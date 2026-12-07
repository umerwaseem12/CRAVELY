import { prisma } from "../lib/prisma.js";
import { ApiError } from "../utils/ApiError.js";
import { money } from "../utils/serialize.js";

export async function listFavorites(userId) {
  const favorites = await prisma.favorite.findMany({
    where: { userId },
    include: {
      restaurant: {
        select: {
          id: true,
          name: true,
          slug: true,
          image: true,
          city: true,
          ratingAvg: true,
          deliveryFee: true,
        },
      },
      menuItem: {
        select: {
          id: true,
          name: true,
          image: true,
          price: true,
          restaurant: { select: { id: true, name: true, slug: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return {
    favorites: favorites.map((favorite) => ({
      ...favorite,
      restaurant: favorite.restaurant
        ? {
            ...favorite.restaurant,
            ratingAvg: money(favorite.restaurant.ratingAvg),
            deliveryFee: money(favorite.restaurant.deliveryFee),
          }
        : null,
      menuItem: favorite.menuItem
        ? { ...favorite.menuItem, price: money(favorite.menuItem.price) }
        : null,
    })),
  };
}

export async function addFavorite(userId, { restaurantId, menuItemId }) {
  if (restaurantId) {
    const restaurant = await prisma.restaurant.findFirst({
      where: { id: restaurantId, isApproved: true, isActive: true },
      select: { id: true },
    });
    if (!restaurant) throw ApiError.notFound("Restaurant not found");
  }

  if (menuItemId) {
    const item = await prisma.menuItem.findFirst({
      where: { id: menuItemId, isAvailable: true },
      select: { id: true },
    });
    if (!item) throw ApiError.notFound("Menu item not found");
  }

  const existing = await prisma.favorite.findFirst({
    where: { userId, restaurantId: restaurantId || null, menuItemId: menuItemId || null },
  });

  if (existing) return { favorite: existing, alreadyExists: true };

  const favorite = await prisma.favorite.create({
    data: {
      userId,
      restaurantId: restaurantId || null,
      menuItemId: menuItemId || null,
    },
  });

  return { favorite, alreadyExists: false };
}

export async function removeFavorite(userId, favoriteId) {
  const favorite = await prisma.favorite.findFirst({
    where: { id: favoriteId, userId },
    select: { id: true },
  });
  if (!favorite) throw ApiError.notFound("Favorite not found");

  await prisma.favorite.delete({ where: { id: favorite.id } });
  return { message: "Removed from favourites" };
}

export async function removeFavoriteByTarget(userId, { restaurantId, menuItemId }) {
  await prisma.favorite.deleteMany({
    where: { userId, restaurantId: restaurantId || null, menuItemId: menuItemId || null },
  });
  return { message: "Removed from favourites" };
}
