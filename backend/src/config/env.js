import dotenv from "dotenv";

dotenv.config();

const isProduction = process.env.NODE_ENV === "production";

const jwtSecret = process.env.JWT_SECRET || "";

if (isProduction && jwtSecret.length < 32) {
  throw new Error(
    "JWT_SECRET must be set to at least 32 characters in production."
  );
}

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is not set.");
}

export const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  isProduction,
  port: Number(process.env.PORT) || 5000,
  // Bind to loopback in development by default. Production hosts need 0.0.0.0.
  host: process.env.HOST || (isProduction ? "0.0.0.0" : "127.0.0.1"),
  // Number of trusted reverse-proxy hops. Disabled in development.
  trustProxy:
    process.env.TRUST_PROXY !== undefined
      ? Number(process.env.TRUST_PROXY)
      : isProduction
        ? 1
        : false,
  databaseUrl: process.env.DATABASE_URL,
  // Development fallback keeps `npm run dev` working without a .env file.
  jwtSecret: jwtSecret || "cravely-local-development-secret-do-not-use-in-prod",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  // Public OAuth client id of the Google Cloud "Web application" client.
  googleClientId: process.env.GOOGLE_CLIENT_ID || "",
  corsOrigins: (process.env.CORS_ORIGINS || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
  commissionPercent: Number(process.env.PLATFORM_COMMISSION_PERCENT) || 10,
  // Optional AI provider (OpenAI-compatible). Leave AI_API_KEY empty to use built-in chatbot replies.
  aiApiKey: process.env.AI_API_KEY || "",
  aiBaseUrl: process.env.AI_BASE_URL || "https://api.openai.com/v1",
  aiModel: process.env.AI_MODEL || "gpt-4o-mini",
  // Resend (https://resend.com) sends signup OTP emails.
  resendApiKey: process.env.RESEND_API_KEY || "",
  emailFrom: process.env.EMAIL_FROM || "CRAVELY <onboarding@resend.dev>",
};
