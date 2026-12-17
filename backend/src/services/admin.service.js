import { prisma } from "../lib/prisma.js";
import { ApiError } from "../utils/ApiError.js";
import { money } from "../utils/serialize.js";
import { pagination } from "../utils/helpers.js";

export async function getPlatformStats() {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const sevenDaysAgo = new Date(startOfToday);
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);

  const [
    users,
    restaurants,
    orders,
    revenueAgg,
    todayOrders,
    todayRevenueAgg,
    pendingApprovals,
    recentOrders,
    statusCounts,
    recentWeekOrders,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.restaurant.count(),
    prisma.order.count(),
    prisma.order.aggregate({
      where: { status: { not: "CANCELLED" } },
      _sum: { total: true },
    }),
    prisma.order.count({ where: { placedAt: { gte: startOfToday } } }),
    prisma.order.aggregate({
      where: { placedAt: { gte: startOfToday }, status: { not: "CANCELLED" } },
      _sum: { total: true },
    }),
    prisma.restaurant.count({ where: { isApproved: false } }),
    prisma.order.findMany({
      take: 8,
      orderBy: { placedAt: "desc" },
      include: {
        user: { select: { name: true, email: true } },
        restaurant: { select: { name: true } },
      },
    }),
    prisma.order.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.order.findMany({
      where: { placedAt: { gte: sevenDaysAgo } },
      select: { placedAt: true, total: true, status: true },
    }),
  ]);

  const buckets = new Map();
  for (let index = 0; index < 7; index += 1) {
    const day = new Date(sevenDaysAgo);
    day.setDate(sevenDaysAgo.getDate() + index);
    const key = day.toISOString().slice(0, 10);
    buckets.set(key, { date: key, revenue: 0, orders: 0 });
  }
  for (const order of recentWeekOrders) {
    const bucket = buckets.get(order.placedAt.toISOString().slice(0, 10));
    if (bucket) {
      bucket.orders += 1;
      if (order.status !== "CANCELLED") {
        bucket.revenue = Number((bucket.revenue + money(order.total)).toFixed(2));
      }
    }
  }

  return {
    totals: {
      users,
      restaurants,
      orders,
      revenue: money(revenueAgg._sum.total),
      pendingApprovals,
    },
    today: { orders: todayOrders, revenue: money(todayRevenueAgg._sum.total) },
    statusBreakdown: statusCounts.map((row) => ({
      status: row.status,
      count: row._count._all,
    })),
    last7Days: [...buckets.values()],
    recentOrders: recentOrders.map((order) => ({
      ...order,
      total: money(order.total),
    })),
  };
}

export async function listUsers(query) {
  const { page, limit, skip, take } = pagination(query);
  const where = {};
  if (query.role) where.role = query.role;
  if (query.search) {
    where.OR = [
      { name: { contains: query.search, mode: "insensitive" } },
      { email: { contains: query.search, mode: "insensitive" } },
      { phone: { contains: query.search, mode: "insensitive" } },
    ];
  }

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        isActive: true,
        createdAt: true,
        _count: { select: { orders: true } },
      },
      orderBy: { createdAt: "desc" },
      skip,
      take,
    }),
    prisma.user.count({ where }),
  ]);

  return {
    users,
    meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
}

export async function updateUser(actor, userId, data) {
  if (actor.id === userId) {
    throw ApiError.badRequest("You cannot change your own role or suspend yourself");
  }

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw ApiError.notFound("User not found");

  // Admin accounts cannot be changed from this endpoint, so one admin cannot
  // demote, suspend or overwrite another admin.
  if (user.role === "ADMIN") {
    throw ApiError.badRequest("Admin accounts cannot be modified here");
  }

  const updated = await prisma.user.update({
    where: { id: userId },
    data,
    select: { id: true, name: true, email: true, role: true, isActive: true },
  });

  if (data.role === "RESTAURANT_OWNER" && !user.ownerProfile) {
    await prisma.restaurantOwner.upsert({
      where: { userId },
      update: {},
      create: { userId, status: "APPROVED" },
    });
  }

  return { user: updated };
}

export async function listRestaurants(query) {
  const { page, limit, skip, take } = pagination(query);
  const where = {};
  if (query.search) {
    where.OR = [
      { name: { contains: query.search, mode: "insensitive" } },
      { city: { contains: query.search, mode: "insensitive" } },
    ];
  }
  if (query.approved !== undefined) where.isApproved = query.approved;

  const [restaurants, total] = await Promise.all([
    prisma.restaurant.findMany({
      where,
      include: {
        owner: { include: { user: { select: { id: true, name: true, email: true } } } },
        _count: { select: { menuItems: true, orders: true, reviews: true } },
      },
      orderBy: { createdAt: "desc" },
      skip,
      take,
    }),
    prisma.restaurant.count({ where }),
  ]);

  return {
    restaurants: restaurants.map((restaurant) => ({
      ...restaurant,
      deliveryFee: money(restaurant.deliveryFee),
      minOrder: money(restaurant.minOrder),
      ratingAvg: money(restaurant.ratingAvg),
    })),
    meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
}

export async function moderateRestaurant(restaurantId, data) {
  const restaurant = await prisma.restaurant.findUnique({
    where: { id: restaurantId },
    select: { id: true },
  });
  if (!restaurant) throw ApiError.notFound("Restaurant not found");

  const updated = await prisma.restaurant.update({
    where: { id: restaurantId },
    data,
  });

  return {
    restaurant: {
      ...updated,
      deliveryFee: money(updated.deliveryFee),
      minOrder: money(updated.minOrder),
      ratingAvg: money(updated.ratingAvg),
    },
  };
}

export async function listAllOrders(query) {
  const { page, limit, skip, take } = pagination(query);
  const where = {};
  if (query.status) where.status = query.status;
  if (query.restaurantId) where.restaurantId = query.restaurantId;

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      include: {
        user: { select: { id: true, name: true, email: true } },
        restaurant: { select: { id: true, name: true } },
        payment: true,
      },
      orderBy: { placedAt: "desc" },
      skip,
      take,
    }),
    prisma.order.count({ where }),
  ]);

  return {
    orders: orders.map((order) => ({
      ...order,
      subtotal: money(order.subtotal),
      deliveryFee: money(order.deliveryFee),
      discount: money(order.discount),
      total: money(order.total),
      payment: order.payment
        ? { ...order.payment, amount: money(order.payment.amount) }
        : null,
    })),
    meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
}

export async function listAllReviews(query) {
  const { page, limit, skip, take } = pagination(query);
  const where = {};
  if (query.hidden !== undefined) where.isHidden = query.hidden;

  const [reviews, total] = await Promise.all([
    prisma.review.findMany({
      where,
      include: {
        user: { select: { id: true, name: true, email: true } },
        restaurant: { select: { id: true, name: true } },
        menuItem: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: "desc" },
      skip,
      take,
    }),
    prisma.review.count({ where }),
  ]);

  return {
    reviews,
    meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
}

export async function listCoupons() {
  const coupons = await prisma.coupon.findMany({
    include: { restaurant: { select: { id: true, name: true } } },
    orderBy: { createdAt: "desc" },
  });
  return {
    coupons: coupons.map((coupon) => ({
      ...coupon,
      value: money(coupon.value),
      minSubtotal: money(coupon.minSubtotal),
      maxDiscount: coupon.maxDiscount === null ? null : money(coupon.maxDiscount),
    })),
  };
}

export async function createCoupon(data) {
  if (data.type === "PERCENT" && data.value > 100) {
    throw ApiError.badRequest("A percentage coupon cannot exceed 100%");
  }
  const coupon = await prisma.coupon.create({
    data: { ...data, code: data.code.toUpperCase() },
  });
  return {
    coupon: {
      ...coupon,
      value: money(coupon.value),
      minSubtotal: money(coupon.minSubtotal),
      maxDiscount: coupon.maxDiscount === null ? null : money(coupon.maxDiscount),
    },
  };
}

export async function updateCoupon(couponId, data) {
  const coupon = await prisma.coupon.findUnique({ where: { id: couponId } });
  if (!coupon) throw ApiError.notFound("Coupon not found");

  const updated = await prisma.coupon.update({
    where: { id: couponId },
    data: { ...data, ...(data.code ? { code: data.code.toUpperCase() } : {}) },
  });

  return {
    coupon: {
      ...updated,
      value: money(updated.value),
      minSubtotal: money(updated.minSubtotal),
      maxDiscount: updated.maxDiscount === null ? null : money(updated.maxDiscount),
    },
  };
}

export async function deleteCoupon(couponId) {
  await prisma.coupon.delete({ where: { id: couponId } });
  return { message: "Coupon deleted" };
}

export async function getSettings() {
  const rows = await prisma.platformSetting.findMany();
  return rows.reduce((acc, row) => ({ ...acc, [row.key]: row.value }), {});
}

export async function updateSettings(values) {
  const entries = Object.entries(values);
  await prisma.$transaction(
    entries.map(([key, value]) =>
      prisma.platformSetting.upsert({
        where: { key },
        update: { value },
        create: { key, value },
      })
    )
  );
  return getSettings();
}
