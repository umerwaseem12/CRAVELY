import { randomInt, randomUUID } from "node:crypto";
import { prisma } from "../lib/prisma.js";
import { env } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";
import { comparePassword, hashPassword } from "../utils/password.js";
import { signAccessToken } from "../utils/jwt.js";
import { assertRealEmail, sendOtpEmail } from "../utils/email.js";

const publicUser = {
  id: true,
  name: true,
  email: true,
  phone: true,
  avatarUrl: true,
  role: true,
  createdAt: true,
};

const OTP_TTL_MS = 10 * 60 * 1000;
const OTP_RESEND_COOLDOWN_MS = 60 * 1000;
const OTP_MAX_ATTEMPTS = 5;

function generateOtp() {
  return String(randomInt(100000, 1000000));
}

/**
 * Step 1 of signup: validate the email and send a 6-digit code. The account is
 * only created in verifyEmailOtp after the user enters the code.
 */
export async function register({ name, email, password, phone }) {
  const cleanEmail = await assertRealEmail(email);
  const existing = await prisma.user.findUnique({ where: { email: cleanEmail }, select: { id: true } });
  if (existing) throw ApiError.conflict("An account with this email already exists");

  const recent = await prisma.emailOtp.findFirst({
    where: { email: cleanEmail },
    orderBy: { createdAt: "desc" },
  });
  if (recent && Date.now() - recent.createdAt.getTime() < OTP_RESEND_COOLDOWN_MS) {
    throw ApiError.badRequest("Please wait a minute before requesting a new code.");
  }

  const code = generateOtp();
  const data = {
    email: cleanEmail,
    codeHash: await hashPassword(code),
    name,
    phone: phone || null,
    passwordHash: await hashPassword(password),
    attempts: 0,
    expiresAt: new Date(Date.now() + OTP_TTL_MS),
    createdAt: new Date(),
  };

  const record = recent
    ? await prisma.emailOtp.update({
        where: { id: recent.id },
        data,
      })
    : await prisma.emailOtp.create({ data });

  let delivery;
  try {
    delivery = await sendOtpEmail(cleanEmail, code);
  } catch (error) {
    await prisma.emailOtp.delete({ where: { id: record.id } }).catch(() => {});
    throw error;
  }

  return {
    requiresOtp: true,
    email: cleanEmail,
    message: "Verification code sent to your email",
    ...(delivery?.devCode ? { devCode: delivery.devCode } : {}),
  };
}

export async function resendOtp({ email }) {
  const cleanEmail = String(email || "").trim().toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email: cleanEmail }, select: { id: true } });
  if (existing) throw ApiError.conflict("An account with this email already exists");

  const record = await prisma.emailOtp.findFirst({
    where: { email: cleanEmail },
    orderBy: { createdAt: "desc" },
  });
  if (!record) throw ApiError.badRequest("Start signup again to get a new code.");
  if (Date.now() - record.createdAt.getTime() < OTP_RESEND_COOLDOWN_MS) {
    throw ApiError.badRequest("Please wait a minute before requesting a new code.");
  }

  const code = generateOtp();

  // Send first so a delivery failure does not burn the resend cooldown.
  const delivery = await sendOtpEmail(cleanEmail, code);

  await prisma.emailOtp.update({
    where: { id: record.id },
    data: {
      codeHash: await hashPassword(code),
      attempts: 0,
      expiresAt: new Date(Date.now() + OTP_TTL_MS),
      createdAt: new Date(),
    },
  });

  return {
    requiresOtp: true,
    email: cleanEmail,
    message: "Verification code sent again",
    ...(delivery?.devCode ? { devCode: delivery.devCode } : {}),
  };
}

export async function verifyEmailOtp({ email, code }) {
  const cleanEmail = String(email || "").trim().toLowerCase();
  const record = await prisma.emailOtp.findFirst({
    where: { email: cleanEmail },
    orderBy: { createdAt: "desc" },
  });
  if (!record) throw ApiError.badRequest("Request a verification code first.");
  if (record.expiresAt.getTime() < Date.now()) {
    throw ApiError.badRequest("Code expired. Request a new code.");
  }
  if (record.attempts >= OTP_MAX_ATTEMPTS) {
    throw ApiError.badRequest("Too many wrong attempts. Request a new code.");
  }

  const valid = await comparePassword(String(code || ""), record.codeHash);
  if (!valid) {
    await prisma.emailOtp.update({
      where: { id: record.id },
      data: { attempts: { increment: 1 } },
    });
    throw ApiError.badRequest("Incorrect verification code. Try again.");
  }

  const existing = await prisma.user.findUnique({ where: { email: cleanEmail }, select: { id: true } });
  if (existing) {
    await prisma.emailOtp.deleteMany({ where: { email: cleanEmail } });
    throw ApiError.conflict("An account with this email already exists");
  }

  const user = await prisma.user.create({
    data: {
      name: record.name,
      email: cleanEmail,
      phone: record.phone || undefined,
      password: record.passwordHash,
      role: "CUSTOMER",
    },
    select: publicUser,
  });
  await prisma.emailOtp.deleteMany({ where: { email: cleanEmail } });

  return { user, token: signAccessToken(user) };
}

export async function login({ email, password }) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) throw ApiError.unauthorized("Email or password is incorrect");

  const valid = await comparePassword(password, user.password);
  if (!valid) throw ApiError.unauthorized("Email or password is incorrect");
  if (!user.isActive) throw ApiError.forbidden("This account has been suspended");

  const safeUser = await prisma.user.findUnique({
    where: { id: user.id },
    select: publicUser,
  });

  return { user: safeUser, token: signAccessToken(user) };
}

const GOOGLE_TOKENINFO = "https://oauth2.googleapis.com/tokeninfo";

/**
 * Verifies a Google OAuth access token with Google itself and returns the
 * profile. The audience check makes sure the token was issued to CRAVELY's
 * own Google client, so a token from another app cannot be replayed here.
 */
async function verifyGoogleAccessToken(accessToken) {
  if (!env.googleClientId) {
    throw new ApiError(503, "Google sign-in is not configured on this server");
  }

  let response;
  try {
    response = await fetch(
      `${GOOGLE_TOKENINFO}?access_token=${encodeURIComponent(accessToken)}`,
      { headers: { Accept: "application/json" } }
    );
  } catch {
    throw new ApiError(503, "Could not reach Google to verify the sign-in. Please retry.");
  }

  if (!response.ok) {
    throw ApiError.unauthorized("Google sign-in could not be verified. Please try again.");
  }

  const profile = await response.json();

  if (profile.aud !== env.googleClientId) {
    throw ApiError.unauthorized("Google sign-in could not be verified. Please try again.");
  }

  const emailVerified =
    profile.email_verified === true || profile.email_verified === "true";
  if (!emailVerified) {
    throw ApiError.forbidden("Your Google email is not verified yet");
  }

  if (!profile.email) {
    throw ApiError.badRequest("Google did not share an email address for this account");
  }

  if (profile.exp && Number(profile.exp) * 1000 < Date.now()) {
    throw ApiError.unauthorized("Google sign-in expired. Please try again.");
  }

  return profile;
}

export async function loginWithGoogle({ accessToken }) {
  const profile = await verifyGoogleAccessToken(accessToken);
  const email = String(profile.email).trim().toLowerCase();
  const name = (profile.name || "").trim() || email.split("@")[0];
  const avatarUrl = profile.picture || null;

  let user = await prisma.user.findUnique({ where: { email } });

  if (!user) {
    try {
      user = await prisma.user.create({
        data: {
          name,
          email,
          // Google accounts have no local password; store an unguessable hash so
          // password login stays impossible until the user sets one.
          password: await hashPassword(randomUUID()),
          avatarUrl,
          role: "CUSTOMER",
        },
      });
    } catch (error) {
      // Two parallel first-time logins can race on the unique email.
      if (error?.code === "P2002") {
        user = await prisma.user.findUnique({ where: { email } });
      } else {
        throw error;
      }
    }
  }

  if (!user) throw ApiError.unauthorized("Google sign-in failed. Please try again.");
  if (!user.isActive) throw ApiError.forbidden("This account has been suspended");

  if (!user.avatarUrl && avatarUrl) {
    user = await prisma.user.update({
      where: { id: user.id },
      data: { avatarUrl },
    });
  }

  const safeUser = await prisma.user.findUnique({
    where: { id: user.id },
    select: publicUser,
  });

  return { user: safeUser, token: signAccessToken(user) };
}

export async function getProfile(userId) {
  const [user, orderCount] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      select: {
        ...publicUser,
        addresses: { orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }] },
        _count: { select: { orders: true, favorites: true, reviews: true } },
      },
    }),
    prisma.order.count({ where: { userId } }),
  ]);

  if (!user) throw ApiError.notFound("User not found");
  return { ...user, orderCount };
}

export async function updateProfile(userId, data) {
  return prisma.user.update({
    where: { id: userId },
    data,
    select: publicUser,
  });
}

export async function changePassword(userId, { currentPassword, newPassword }) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { password: true },
  });
  if (!user) throw ApiError.notFound("User not found");

  const valid = await comparePassword(currentPassword, user.password);
  if (!valid) throw ApiError.badRequest("Current password is incorrect");

  await prisma.user.update({
    where: { id: userId },
    data: { password: await hashPassword(newPassword) },
  });

  return { message: "Password updated" };
}
