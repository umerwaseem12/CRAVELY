import { prisma } from "../lib/prisma.js";
import { ApiError } from "../utils/ApiError.js";
import { pagination } from "../utils/helpers.js";

async function recalculateRestaurantRating(restaurantId) {
  const aggregate = await prisma.review.aggregate({
    where: { restaurantId, isHidden: false },
    _avg: { rating: true },
    _count: { _all: true },
  });

  await prisma.restaurant.update({
    where: { id: restaurantId },
    data: {
      ratingAvg: aggregate._avg.rating ? Number(aggregate._avg.rating.toFixed(2)) : 0,
      ratingCount: aggregate._count._all,
    },
  });
}

export async function listRestaurantReviews(restaurantId, query) {
  const { page, limit, skip, take } = pagination(query);

  const restaurant = await prisma.restaurant.findFirst({
    where: { OR: [{ id: restaurantId }, { slug: restaurantId }] },
    select: { id: true, ratingAvg: true, ratingCount: true },
  });
  if (!restaurant) throw ApiError.notFound("Restaurant not found");

  const [reviews, total] = await Promise.all([
    prisma.review.findMany({
      where: { restaurantId: restaurant.id, isHidden: false },
      include: {
        user: { select: { id: true, name: true, avatarUrl: true } },
        menuItem: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: "desc" },
      skip,
      take,
    }),
    prisma.review.count({ where: { restaurantId: restaurant.id, isHidden: false } }),
  ]);

  return {
    reviews,
    ratingAvg: Number(restaurant.ratingAvg),
    ratingCount: restaurant.ratingCount,
    meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
}

export async function createReview(user, restaurantId, { rating, comment, menuItemId }) {
  const restaurant = await prisma.restaurant.findFirst({
    where: { OR: [{ id: restaurantId }, { slug: restaurantId }] },
    select: { id: true },
  });
  if (!restaurant) throw ApiError.notFound("Restaurant not found");

  const deliveredOrder = await prisma.order.findFirst({
    where: { userId: user.id, restaurantId: restaurant.id, status: "DELIVERED" },
    select: { id: true },
  });

  if (!deliveredOrder) {
    throw ApiError.forbidden("You can review a restaurant after a delivered order");
  }

  if (menuItemId) {
    const item = await prisma.menuItem.findFirst({
      where: { id: menuItemId, restaurantId: restaurant.id },
      select: { id: true },
    });
    if (!item) throw ApiError.badRequest("That dish does not belong to this restaurant");
  }

  const existing = await prisma.review.findFirst({
    where: {
      userId: user.id,
      restaurantId: restaurant.id,
      menuItemId: menuItemId || null,
    },
    select: { id: true },
  });
  if (existing) throw ApiError.conflict("You have already reviewed this item");

  const review = await prisma.review.create({
    data: {
      userId: user.id,
      restaurantId: restaurant.id,
      menuItemId: menuItemId || null,
      rating,
      comment,
    },
    include: { user: { select: { id: true, name: true, avatarUrl: true } } },
  });

  await recalculateRestaurantRating(restaurant.id);
  return { review };
}

export async function deleteReview(user, reviewId) {
  const review = await prisma.review.findUnique({
    where: { id: reviewId },
    select: { id: true, userId: true, restaurantId: true },
  });
  if (!review) throw ApiError.notFound("Review not found");
  if (review.userId !== user.id && user.role !== "ADMIN") {
    throw ApiError.forbidden("You can only delete your own review");
  }

  await prisma.review.delete({ where: { id: review.id } });
  await recalculateRestaurantRating(review.restaurantId);
  return { message: "Review deleted" };
}

export async function setReviewVisibility(reviewId, isHidden) {
  const review = await prisma.review.findUnique({
    where: { id: reviewId },
    select: { id: true, restaurantId: true },
  });
  if (!review) throw ApiError.notFound("Review not found");

  const updated = await prisma.review.update({
    where: { id: review.id },
    data: { isHidden },
  });

  await recalculateRestaurantRating(review.restaurantId);
  return updated;
}
