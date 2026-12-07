import { prisma } from "../lib/prisma.js";
import { ApiError } from "../utils/ApiError.js";
import { isOpenNow } from "../utils/time.js";
import { pagination } from "../utils/helpers.js";
import { serializeMenuItem, serializeRestaurant } from "../utils/serialize.js";

const listInclude = {
  _count: { select: { menuItems: true, reviews: true } },
  categories: { where: { isActive: true }, select: { id: true, name: true } },
};

function decorate(restaurant) {
  return {
    ...serializeRestaurant(restaurant),
    isOpen: isOpenNow(restaurant.openingTime, restaurant.closingTime),
    deliveryEstimate: `${restaurant.deliveryMinMinutes}–${restaurant.deliveryMaxMinutes} min`,
  };
}

export async function listRestaurants(query) {
  const { page, limit, skip, take } = pagination(query);
  const where = { isApproved: true, isActive: true };

  if (query.city) where.city = { equals: query.city, mode: "insensitive" };
  if (query.minRating) where.ratingAvg = { gte: query.minRating };
  if (query.maxDeliveryFee !== undefined) where.deliveryFee = { lte: query.maxDeliveryFee };

  if (query.q) {
    where.OR = [
      { name: { contains: query.q, mode: "insensitive" } },
      { cuisine: { contains: query.q, mode: "insensitive" } },
      { description: { contains: query.q, mode: "insensitive" } },
      { city: { contains: query.q, mode: "insensitive" } },
      {
        menuItems: {
          some: {
            isAvailable: true,
            name: { contains: query.q, mode: "insensitive" },
          },
        },
      },
    ];
  }

  const menuConditions = { isAvailable: true };
  if (query.category) {
    menuConditions.category = { name: { equals: query.category, mode: "insensitive" } };
  }
  if (query.minPrice !== undefined) menuConditions.price = { gte: query.minPrice };
  if (query.maxPrice !== undefined) {
    menuConditions.price = { ...(menuConditions.price || {}), lte: query.maxPrice };
  }
  if (query.category || query.minPrice !== undefined || query.maxPrice !== undefined) {
    where.menuItems = { some: menuConditions };
  }

  const orderBy = {
    popular: [{ ratingCount: "desc" }, { ratingAvg: "desc" }, { name: "asc" }],
    rating: [{ ratingAvg: "desc" }, { ratingCount: "desc" }],
    delivery: [{ deliveryFee: "asc" }, { deliveryMinMinutes: "asc" }],
    newest: [{ createdAt: "desc" }],
    name: [{ name: "asc" }],
  }[query.sort || "popular"];

  const [items, total] = await Promise.all([
    prisma.restaurant.findMany({ where, include: listInclude, orderBy, skip, take }),
    prisma.restaurant.count({ where }),
  ]);

  return {
    restaurants: items.map(decorate),
    meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
}

export async function getRestaurant(idOrSlug, userId) {
  const restaurant = await prisma.restaurant.findFirst({
    where: {
      OR: [{ id: idOrSlug }, { slug: idOrSlug }],
      isApproved: true,
      isActive: true,
    },
    include: {
      categories: {
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
      },
      menuItems: {
        where: { isAvailable: true },
        orderBy: [{ isFeatured: "desc" }, { name: "asc" }],
        include: {
          category: { select: { id: true, name: true } },
          customizationGroups: { include: { options: true } },
        },
      },
      reviews: {
        where: { isHidden: false },
        orderBy: { createdAt: "desc" },
        take: 6,
        include: { user: { select: { id: true, name: true, avatarUrl: true } } },
      },
      _count: { select: { reviews: true, orders: true } },
    },
  });

  if (!restaurant) throw ApiError.notFound("Restaurant not found");

  let isFavorite = false;
  if (userId) {
    const favorite = await prisma.favorite.findFirst({
      where: { userId, restaurantId: restaurant.id },
      select: { id: true },
    });
    isFavorite = Boolean(favorite);
  }

  return {
    restaurant: {
      ...decorate(restaurant),
      menuItems: restaurant.menuItems.map(serializeMenuItem),
      reviews: restaurant.reviews,
      isFavorite,
    },
  };
}

export async function getMenu(restaurantId) {
  const restaurant = await prisma.restaurant.findFirst({
    where: { OR: [{ id: restaurantId }, { slug: restaurantId }], isActive: true },
    select: { id: true, name: true, isApproved: true },
  });
  if (!restaurant || !restaurant.isApproved) throw ApiError.notFound("Restaurant not found");

  const [categories, menuItems] = await Promise.all([
    prisma.menuCategory.findMany({
      where: { restaurantId: restaurant.id, isActive: true },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.menuItem.findMany({
      where: { restaurantId: restaurant.id, isAvailable: true },
      include: {
        category: { select: { id: true, name: true } },
        customizationGroups: { include: { options: true } },
      },
      orderBy: [{ isFeatured: "desc" }, { name: "asc" }],
    }),
  ]);

  return {
    restaurantId: restaurant.id,
    categories,
    menuItems: menuItems.map(serializeMenuItem),
  };
}

export async function getMenuItem(itemId) {
  const item = await prisma.menuItem.findFirst({
    where: { id: itemId, isAvailable: true },
    include: {
      restaurant: {
        select: {
          id: true,
          name: true,
          slug: true,
          deliveryFee: true,
          minOrder: true,
          deliveryMinMinutes: true,
          deliveryMaxMinutes: true,
        },
      },
      category: { select: { id: true, name: true } },
      customizationGroups: { include: { options: true } },
    },
  });

  if (!item) throw ApiError.notFound("Menu item not found");
  return { menuItem: serializeMenuItem(item) };
}

export async function search({ q, limit = 6 }) {
  if (!q || q.trim().length < 2) {
    return { restaurants: [], menuItems: [] };
  }

  const [restaurants, menuItems] = await Promise.all([
    prisma.restaurant.findMany({
      where: {
        isApproved: true,
        isActive: true,
        OR: [
          { name: { contains: q, mode: "insensitive" } },
          { cuisine: { contains: q, mode: "insensitive" } },
          { city: { contains: q, mode: "insensitive" } },
        ],
      },
      include: listInclude,
      take: limit,
    }),
    prisma.menuItem.findMany({
      where: {
        isAvailable: true,
        name: { contains: q, mode: "insensitive" },
        restaurant: { isApproved: true, isActive: true },
      },
      include: {
        restaurant: { select: { id: true, name: true, slug: true } },
        category: { select: { id: true, name: true } },
      },
      take: limit,
    }),
  ]);

  return {
    restaurants: restaurants.map(decorate),
    menuItems: menuItems.map(serializeMenuItem),
  };
}

export async function listCities() {
  const rows = await prisma.restaurant.findMany({
    where: { isApproved: true, isActive: true },
    select: { city: true },
    distinct: ["city"],
    orderBy: { city: "asc" },
  });
  return rows.map((row) => row.city);
}

export async function listCategories() {
  const rows = await prisma.menuCategory.findMany({
    where: {
      isActive: true,
      restaurant: { isApproved: true, isActive: true },
    },
    select: { name: true, restaurantId: true },
  });

  const grouped = new Map();
  for (const row of rows) {
    const current = grouped.get(row.name) || { name: row.name, restaurants: new Set() };
    current.restaurants.add(row.restaurantId);
    grouped.set(row.name, current);
  }

  return [...grouped.values()]
    .map((entry) => ({
      name: entry.name,
      restaurantCount: entry.restaurants.size,
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}
