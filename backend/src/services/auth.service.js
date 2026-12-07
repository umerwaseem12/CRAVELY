import { randomUUID } from "node:crypto";
import { prisma } from "../lib/prisma.js";
import { env } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";
import { comparePassword, hashPassword } from "../utils/password.js";
import { signAccessToken } from "../utils/jwt.js";

const publicUser = {
  id: true,
  name: true,
  email: true,
  phone: true,
  avatarUrl: true,
  role: true,
  createdAt: true,
};

export async function register({ name, email, password, phone }) {
  const existing = await prisma.user.findUnique({ where: { email }, select: { id: true } });
  if (existing) throw ApiError.conflict("An account with this email already exists");

  const user = await prisma.user.create({
    data: {
      name,
      email,
      phone,
      password: await hashPassword(password),
      role: "CUSTOMER",
    },
    select: publicUser,
  });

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
