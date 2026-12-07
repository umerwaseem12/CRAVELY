import { prisma } from "../lib/prisma.js";
import { ApiError } from "../utils/ApiError.js";
import { verifyAccessToken } from "../utils/jwt.js";

function readToken(req) {
  const header = req.headers.authorization || "";
  if (header.startsWith("Bearer ")) return header.slice(7).trim();
  return null;
}

export async function authenticate(req, res, next) {
  try {
    const token = readToken(req);
    if (!token) throw ApiError.unauthorized("Please sign in to continue");

    let payload;
    try {
      payload = verifyAccessToken(token);
    } catch {
      throw ApiError.unauthorized("Your session has expired. Please sign in again.");
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        avatarUrl: true,
        role: true,
        isActive: true,
      },
    });

    if (!user) throw ApiError.unauthorized("Account no longer exists");
    if (!user.isActive) throw ApiError.forbidden("This account has been suspended");

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
}

export async function optionalAuth(req, res, next) {
  const token = readToken(req);
  if (!token) return next();

  try {
    const payload = verifyAccessToken(token);
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, role: true, email: true, name: true },
    });
    if (user) req.user = user;
  } catch {
    // Invalid token on a public route is treated as an anonymous visitor.
  }
  next();
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return next(ApiError.unauthorized());
    if (!roles.includes(req.user.role)) {
      return next(ApiError.forbidden());
    }
    next();
  };
}

export function requireApprovedOwner(req, res, next) {
  if (!req.user) return next(ApiError.unauthorized());
  if (req.user.role !== "RESTAURANT_OWNER" && req.user.role !== "ADMIN") {
    return next(ApiError.forbidden("Restaurant owner account required"));
  }
  next();
}
