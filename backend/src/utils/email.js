import { resolveMx } from "node:dns/promises";
import { env } from "../config/env.js";
import { ApiError } from "./ApiError.js";

const MAJOR_DOMAINS = ["gmail.com", "yahoo.com", "hotmail.com", "outlook.com", "icloud.com"];

const DISPOSABLE_DOMAINS = new Set([
  "mailinator.com",
  "tempmail.com",
  "temp-mail.org",
  "10minutemail.com",
  "guerrillamail.com",
  "yopmail.com",
  "sharklasers.com",
  "trashmail.com",
  "throwawaymail.com",
  "getnada.com",
  "fakeinbox.com",
]);

const mxCache = new Map();
const MX_CACHE_MS = 10 * 60 * 1000;

function editDistance(a, b) {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j += 1) dp[0][j] = j;
  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
    }
  }
  return dp[a.length][b.length];
}

function domainHasMx(domain) {
  const cached = mxCache.get(domain);
  if (cached && cached.expires > Date.now()) return cached.promise;

  const promise = resolveMx(domain).then(
    (records) => records.length > 0 && records.some((record) => record.exchange),
    (error) => {
      if (error?.code === "ENOTFOUND" || error?.code === "ENODATA") return false;
      // DNS server hiccup: don't block a signup that might be valid.
      return true;
    }
  );
  mxCache.set(domain, { promise, expires: Date.now() + MX_CACHE_MS });
  return promise;
}

/**
 * Rejects malformed emails, common domain typos and domains that cannot
 * receive mail (no MX record). Returns the trimmed lowercase email.
 */
export async function assertRealEmail(rawEmail) {
  const email = String(rawEmail || "").trim().toLowerCase();
  const parts = email.split("@");
  if (parts.length !== 2 || !parts[0] || !parts[1] || /\s/.test(email)) {
    throw ApiError.badRequest("Enter a valid email address");
  }
  const [local, domain] = parts;
  if (
    !/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+$/.test(local) ||
    local.startsWith(".") ||
    local.endsWith(".") ||
    local.includes("..")
  ) {
    throw ApiError.badRequest("Enter a valid email address");
  }
  if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(domain)) {
    throw ApiError.badRequest("Enter a real email address");
  }

  if (DISPOSABLE_DOMAINS.has(domain)) {
    throw ApiError.badRequest("Temporary email addresses are not allowed. Use your real email.");
  }

  const ok = await domainHasMx(domain);
  if (!ok) {
    // Only suggest a typo fix when the entered domain cannot receive mail.
    // Legitimate domains that happen to be one edit away from a major
    // provider (e.g. ymail.com, mail.com) still have MX records and pass.
    for (const major of MAJOR_DOMAINS) {
      if (domain !== major && editDistance(domain, major) <= 1) {
        throw ApiError.badRequest(`Did you mean @${major}? Check your email spelling.`);
      }
    }
    throw ApiError.badRequest("This email domain does not exist. Enter a real email address.");
  }
  return email;
}

/**
 * Sends a 6-digit signup code with Resend. In development, if no API key is
 * configured, the code is logged and returned so local signup still works.
 */
export async function sendOtpEmail(email, code) {
  const subject = "Your CRAVELY verification code";
  const text = `Your CRAVELY verification code is ${code}. It expires in 10 minutes. If you did not sign up, ignore this email.`;
  const html = `<div style="font-family:Arial,sans-serif;background:#101010;color:#fff;padding:32px;border-radius:12px">
    <h2 style="margin:0 0 12px;color:#ff6b24">CRAVELY</h2>
    <p>Your verification code is:</p>
    <p style="font-size:32px;font-weight:800;letter-spacing:8px;margin:12px 0">${code}</p>
    <p style="color:#aaa">This code expires in 10 minutes. If you did not sign up, ignore this email.</p>
  </div>`;

  if (!env.resendApiKey) {
    if (env.isProduction) {
      throw new ApiError(503, "Email service is not configured on this server.");
    }
    console.log(`[email] OTP for ${email}: ${code}`);
    return { devCode: code };
  }

  let response;
  try {
    response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from: env.emailFrom, to: [email], subject, text, html }),
    });
  } catch {
    throw new ApiError(503, "Could not reach the email service. Please try again.");
  }

  if (!response.ok) {
    let detail = "";
    try {
      detail = (await response.json())?.message || "";
    } catch {
      /* ignore */
    }
    console.error("[email] Resend error:", response.status, detail);
    throw new ApiError(502, "Could not send the verification email. Please try again.");
  }

  return {};
}

/**
 * Sends an admin reply to a contact-form message sender.
 */
export async function sendContactReplyEmail(email, name, reply) {
  const subject = "Reply from CRAVELY support";
  const text = `Hi ${name},\n\n${reply}\n\nThanks,\nCRAVELY Support`;
  const html = `<div style="font-family:Arial,sans-serif;background:#101010;color:#fff;padding:32px;border-radius:12px">
    <h2 style="margin:0 0 12px;color:#ff6b24">CRAVELY</h2>
    <p>Hi ${name},</p>
    <p style="white-space:pre-wrap">${reply}</p>
    <p style="color:#aaa;margin-top:24px">Thanks,<br/>CRAVELY Support</p>
  </div>`;

  if (!env.resendApiKey) {
    if (env.isProduction) {
      throw new ApiError(503, "Email service is not configured on this server.");
    }
    console.log(`[email] reply to ${email}: ${reply}`);
    return { devReply: reply };
  }

  let response;
  try {
    response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from: env.emailFrom, to: [email], subject, text, html }),
    });
  } catch {
    throw new ApiError(503, "Could not reach the email service. Please try again.");
  }

  if (!response.ok) {
    let detail = "";
    try {
      detail = (await response.json())?.message || "";
    } catch {
      /* ignore */
    }
    console.error("[email] Resend error:", response.status, detail);
    throw new ApiError(502, "Could not send the reply email. Please try again.");
  }

  return {};
}
