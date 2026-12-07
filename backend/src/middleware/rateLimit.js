import rateLimit from "express-rate-limit";

const jsonLimit = (message) => ({
  windowMs: 15 * 60 * 1000,
  limit: 25,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { success: false, message },
});

/** Broad protection for every API route. */
export const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 300,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { success: false, message: "Too many requests. Please slow down." },
});

/** Login / register brute-force protection. */
export const authLimiter = rateLimit(jsonLimit("Too many attempts. Try again in 15 minutes."));

/** Write-heavy endpoints (reviews, favourites, orders). */
export const writeLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 40,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { success: false, message: "Too many requests. Please try again shortly." },
});
