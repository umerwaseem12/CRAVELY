import { prisma } from "../lib/prisma.js";
import { ApiError } from "./ApiError.js";

/** Throws unless the user owns the restaurant (admins bypass). */
export async function assertRestaurantAccess(user, restaurantId) {
  if (!user) throw ApiError.unauthorized();
  if (user.role === "ADMIN") return;

  if (user.role !== "RESTAURANT_OWNER") {
    throw ApiError.forbidden("Restaurant owner access required");
  }

  const owned = await prisma.restaurant.findFirst({
    where: { id: restaurantId, owner: { userId: user.id } },
    select: { id: true },
  });

  if (!owned) throw ApiError.forbidden("You can only manage your own restaurant");
}

/** Restaurant ids the user is allowed to manage (all for admins). */
export async function accessibleRestaurantIds(user) {
  if (user.role === "ADMIN") {
    const rows = await prisma.restaurant.findMany({ select: { id: true } });
    return rows.map((row) => row.id);
  }
  const rows = await prisma.restaurant.findMany({
    where: { owner: { userId: user.id } },
    select: { id: true },
  });
  return rows.map((row) => row.id);
}
