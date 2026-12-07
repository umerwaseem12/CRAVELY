import { prisma } from "../lib/prisma.js";
import { ApiError } from "../utils/ApiError.js";
import { assertRestaurantAccess, accessibleRestaurantIds } from "../utils/access.js";
import { uniqueSlug } from "../utils/helpers.js";
import { money, serializeMenuItem } from "../utils/serialize.js";

async function requireOwnerProfile(userId) {
  const profile = await prisma.restaurantOwner.findUnique({
    where: { userId },
    include: {
      restaurants: {
        orderBy: { createdAt: "asc" },
        include: { _count: { select: { menuItems: true, orders: true, reviews: true } } },
      },
    },
  });

  if (!profile) {
    throw ApiError.forbidden(
      "No restaurant owner profile found for this account. Ask an admin to create your restaurant."
    );
  }
  if (profile.status === "SUSPENDED") {
    throw ApiError.forbidden("This restaurant owner account is suspended");
  }

  return profile;
}

export async function getOwnerContext(user) {
  if (user.role === "ADMIN") {
    const restaurants = await prisma.restaurant.findMany({
      include: { _count: { select: { menuItems: true, orders: true, reviews: true } } },
      orderBy: { createdAt: "asc" },
    });
    return {
      profile: { status: "APPROVED", businessName: "Platform administrator" },
      restaurants: restaurants.map((restaurant) => ({
        ...restaurant,
        deliveryFee: money(restaurant.deliveryFee),
        minOrder: money(restaurant.minOrder),
        ratingAvg: money(restaurant.ratingAvg),
      })),
    };
  }

  const profile = await requireOwnerProfile(user.id);
  return {
    profile: {
      id: profile.id,
      status: profile.status,
      businessName: profile.businessName,
      contactPhone: profile.contactPhone,
    },
    restaurants: profile.restaurants.map((restaurant) => ({
      ...restaurant,
      deliveryFee: money(restaurant.deliveryFee),
      minOrder: money(restaurant.minOrder),
      ratingAvg: money(restaurant.ratingAvg),
    })),
  };
}

export async function updateRestaurant(user, restaurantId, data) {
  await assertRestaurantAccess(user, restaurantId);

  const updateData = { ...data };
  if (data.name) {
    const current = await prisma.restaurant.findUnique({
      where: { id: restaurantId },
      select: { name: true, slug: true },
    });
    if (current && current.name !== data.name) {
      updateData.slug = await uniqueSlug(data.name, restaurantId);
    }
  }

  const restaurant = await prisma.restaurant.update({
    where: { id: restaurantId },
    data: updateData,
  });

  return {
    restaurant: {
      ...restaurant,
      deliveryFee: money(restaurant.deliveryFee),
      minOrder: money(restaurant.minOrder),
      ratingAvg: money(restaurant.ratingAvg),
    },
  };
}

export async function listCategories(user, restaurantId) {
  await assertRestaurantAccess(user, restaurantId);
  return prisma.menuCategory.findMany({
    where: { restaurantId },
    orderBy: { sortOrder: "asc" },
    include: { _count: { select: { menuItems: true } } },
  });
}

export async function createCategory(user, restaurantId, data) {
  await assertRestaurantAccess(user, restaurantId);
  return prisma.menuCategory.create({ data: { ...data, restaurantId } });
}

export async function updateCategory(user, categoryId, data) {
  const category = await prisma.menuCategory.findUnique({
    where: { id: categoryId },
    select: { restaurantId: true },
  });
  if (!category) throw ApiError.notFound("Category not found");

  await assertRestaurantAccess(user, category.restaurantId);
  return prisma.menuCategory.update({ where: { id: categoryId }, data });
}

export async function deleteCategory(user, categoryId) {
  const category = await prisma.menuCategory.findUnique({
    where: { id: categoryId },
    select: { restaurantId: true },
  });
  if (!category) throw ApiError.notFound("Category not found");

  await assertRestaurantAccess(user, category.restaurantId);
  await prisma.menuCategory.delete({ where: { id: categoryId } });
  return { message: "Category deleted" };
}

async function validateCategory(restaurantId, categoryId) {
  if (!categoryId) return null;
  const category = await prisma.menuCategory.findFirst({
    where: { id: categoryId, restaurantId },
    select: { id: true },
  });
  if (!category) throw ApiError.badRequest("Category does not belong to this restaurant");
  return category.id;
}

export async function listMenuItems(user, restaurantId) {
  await assertRestaurantAccess(user, restaurantId);
  const items = await prisma.menuItem.findMany({
    where: { restaurantId },
    include: {
      category: { select: { id: true, name: true } },
      customizationGroups: { include: { options: true } },
    },
    orderBy: [{ isAvailable: "desc" }, { name: "asc" }],
  });
  return { menuItems: items.map(serializeMenuItem) };
}

export async function createMenuItem(user, restaurantId, data) {
  await assertRestaurantAccess(user, restaurantId);
  const { customizations, categoryId, ...rest } = data;
  const validCategoryId = await validateCategory(restaurantId, categoryId);

  const item = await prisma.menuItem.create({
    data: {
      ...rest,
      restaurantId,
      categoryId: validCategoryId,
      customizationGroups: customizations?.length
        ? {
            create: customizations.map((group) => ({
              name: group.name,
              type: group.type,
              isRequired: group.isRequired,
              minSelect: group.minSelect,
              maxSelect: group.maxSelect,
              options: {
                create: group.options.map((option) => ({
                  name: option.name,
                  priceDelta: option.priceDelta,
                })),
              },
            })),
          }
        : undefined,
    },
    include: { customizationGroups: { include: { options: true } } },
  });

  return { menuItem: serializeMenuItem(item) };
}

export async function updateMenuItem(user, itemId, data) {
  const existing = await prisma.menuItem.findUnique({
    where: { id: itemId },
    select: { id: true, restaurantId: true },
  });
  if (!existing) throw ApiError.notFound("Menu item not found");

  await assertRestaurantAccess(user, existing.restaurantId);

  const { customizations, categoryId, ...rest } = data;
  const validCategoryId = await validateCategory(existing.restaurantId, categoryId);

  const item = await prisma.$transaction(async (tx) => {
    if (customizations !== undefined) {
      await tx.customizationGroup.deleteMany({ where: { menuItemId: itemId } });
    }

    return tx.menuItem.update({
      where: { id: itemId },
      data: {
        ...rest,
        ...(categoryId !== undefined ? { categoryId: validCategoryId } : {}),
        ...(customizations !== undefined
          ? {
              customizationGroups: {
                create: customizations.map((group) => ({
                  name: group.name,
                  type: group.type,
                  isRequired: group.isRequired,
                  minSelect: group.minSelect,
                  maxSelect: group.maxSelect,
                  options: {
                    create: group.options.map((option) => ({
                      name: option.name,
                      priceDelta: option.priceDelta,
                    })),
                  },
                })),
              },
            }
          : {}),
      },
      include: { customizationGroups: { include: { options: true } } },
    });
  });

  return { menuItem: serializeMenuItem(item) };
}

export async function deleteMenuItem(user, itemId) {
  const item = await prisma.menuItem.findUnique({
    where: { id: itemId },
    select: { id: true, restaurantId: true },
  });
  if (!item) throw ApiError.notFound("Menu item not found");

  await assertRestaurantAccess(user, item.restaurantId);
  await prisma.menuItem.delete({ where: { id: itemId } });
  return { message: "Menu item deleted" };
}

export async function getOwnerStats(user) {
  const restaurantIds = await accessibleRestaurantIds(user);
  if (restaurantIds.length === 0) {
    return {
      totals: { orders: 0, revenue: 0, menuItems: 0, pending: 0, avgOrderValue: 0 },
      today: { orders: 0, revenue: 0 },
      last7Days: [],
      topItems: [],
    };
  }

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const sevenDaysAgo = new Date(startOfToday);
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);

  const [totals, revenueAgg, todayAgg, pending, menuItems, recentOrders, topItems] =
    await Promise.all([
      prisma.order.count({ where: { restaurantId: { in: restaurantIds } } }),
      prisma.order.aggregate({
        where: { restaurantId: { in: restaurantIds }, status: { not: "CANCELLED" } },
        _sum: { total: true },
      }),
      prisma.order.aggregate({
        where: { restaurantId: { in: restaurantIds }, placedAt: { gte: startOfToday } },
        _sum: { total: true },
        _count: { _all: true },
      }),
      prisma.order.count({
        where: { restaurantId: { in: restaurantIds }, status: "PENDING" },
      }),
      prisma.menuItem.count({ where: { restaurantId: { in: restaurantIds } } }),
      prisma.order.findMany({
        where: { restaurantId: { in: restaurantIds }, placedAt: { gte: sevenDaysAgo } },
        select: { placedAt: true, total: true, status: true },
      }),
      prisma.orderItem.groupBy({
        by: ["name"],
        where: {
          order: {
            restaurantId: { in: restaurantIds },
            status: { not: "CANCELLED" },
          },
        },
        _sum: { quantity: true, lineTotal: true },
        orderBy: { _sum: { quantity: "desc" } },
        take: 5,
      }),
    ]);

  const revenue = money(revenueAgg._sum.total);
  const dayBuckets = new Map();
  for (let index = 0; index < 7; index += 1) {
    const day = new Date(sevenDaysAgo);
    day.setDate(sevenDaysAgo.getDate() + index);
    dayBuckets.set(day.toISOString().slice(0, 10), { date: day.toISOString().slice(0, 10), revenue: 0, orders: 0 });
  }
  for (const order of recentOrders) {
    const key = order.placedAt.toISOString().slice(0, 10);
    const bucket = dayBuckets.get(key);
    if (bucket) {
      bucket.orders += 1;
      if (order.status !== "CANCELLED") bucket.revenue = Number((bucket.revenue + money(order.total)).toFixed(2));
    }
  }

  return {
    totals: {
      orders: totals,
      revenue,
      menuItems,
      pending,
      avgOrderValue: totals ? Number((revenue / totals).toFixed(2)) : 0,
    },
    today: { orders: todayAgg._count._all, revenue: money(todayAgg._sum.total) },
    last7Days: [...dayBuckets.values()],
    topItems: topItems.map((row) => ({
      name: row.name,
      quantity: row._sum.quantity || 0,
      revenue: money(row._sum.lineTotal),
    })),
  };
}
