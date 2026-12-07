import { prisma } from "../lib/prisma.js";
import { ApiError } from "../utils/ApiError.js";
import { money, serializeCart } from "../utils/serialize.js";

const cartInclude = {
  items: {
    orderBy: { createdAt: "asc" },
    include: {
      menuItem: { include: { restaurant: true } },
      options: true,
    },
  },
};

export async function ensureCart(userId) {
  const existing = await prisma.cart.findUnique({ where: { userId }, include: cartInclude });
  if (existing) return existing;
  return prisma.cart.create({ data: { userId }, include: cartInclude });
}

export async function getCart(userId) {
  const cart = await ensureCart(userId);
  return serializeCart(cart);
}

async function resolveMenuItem(menuItemId) {
  const menuItem = await prisma.menuItem.findUnique({
    where: { id: menuItemId },
    include: {
      restaurant: { select: { id: true, name: true, isActive: true, isApproved: true } },
      customizationGroups: { include: { options: true } },
    },
  });

  if (!menuItem) throw ApiError.notFound("Menu item not found");
  if (!menuItem.isAvailable) throw ApiError.badRequest("This item is currently unavailable");
  if (!menuItem.restaurant.isActive || !menuItem.restaurant.isApproved) {
    throw ApiError.badRequest("This restaurant is not accepting orders right now");
  }
  return menuItem;
}

function validateOptions(menuItem, optionIds = []) {
  const validOptions = new Map();
  for (const group of menuItem.customizationGroups) {
    for (const option of group.options) {
      if (option.isAvailable) validOptions.set(option.id, { option, group });
    }
  }

  const selected = [];
  for (const optionId of optionIds) {
    const match = validOptions.get(optionId);
    if (!match) throw ApiError.badRequest("One of the selected add-ons is invalid");
    selected.push(match);
  }

  for (const group of menuItem.customizationGroups) {
    const chosen = selected.filter((entry) => entry.group.id === group.id);
    if (group.isRequired && chosen.length < Math.max(1, group.minSelect)) {
      throw ApiError.badRequest(`Please choose an option for "${group.name}"`);
    }
    if (chosen.length > group.maxSelect) {
      throw ApiError.badRequest(`Too many options selected for "${group.name}"`);
    }
    if (group.type === "SINGLE" && chosen.length > 1) {
      throw ApiError.badRequest(`Only one option can be selected for "${group.name}"`);
    }
  }

  return selected.map((entry) => entry.option.id);
}

async function assertSingleRestaurant(cart, restaurantId, restaurantName) {
  const otherLine = cart.items.find(
    (line) => line.menuItem.restaurantId !== restaurantId
  );
  if (otherLine) {
    throw ApiError.conflict(
      `Your cart already has items from ${otherLine.menuItem.restaurant.name}. Clear the cart to order from ${restaurantName}.`
    );
  }
}

export async function addItem(userId, { menuItemId, quantity, optionIds, notes }) {
  const menuItem = await resolveMenuItem(menuItemId);
  const cart = await ensureCart(userId);

  await assertSingleRestaurant(cart, menuItem.restaurantId, menuItem.restaurant.name);

  const validOptionIds = validateOptions(menuItem, optionIds);
  const sortedKey = [...validOptionIds].sort().join(",");

  const existingLine = cart.items.find(
    (line) =>
      line.menuItemId === menuItemId &&
      [...line.options.map((option) => option.id)].sort().join(",") === sortedKey &&
      (line.notes || "") === (notes || "")
  );

  if (existingLine) {
    await prisma.cartItem.update({
      where: { id: existingLine.id },
      data: { quantity: Math.min(30, existingLine.quantity + quantity) },
    });
  } else {
    await prisma.cartItem.create({
      data: {
        cartId: cart.id,
        menuItemId,
        quantity,
        notes,
        options: { connect: validOptionIds.map((id) => ({ id })) },
      },
    });
  }

  return getCart(userId);
}

export async function updateItem(userId, cartItemId, quantity) {
  const line = await prisma.cartItem.findFirst({
    where: { id: cartItemId, cart: { userId } },
    select: { id: true },
  });
  if (!line) throw ApiError.notFound("Cart item not found");

  await prisma.cartItem.update({ where: { id: line.id }, data: { quantity } });
  return getCart(userId);
}

export async function removeItem(userId, cartItemId) {
  const line = await prisma.cartItem.findFirst({
    where: { id: cartItemId, cart: { userId } },
    select: { id: true },
  });
  if (!line) throw ApiError.notFound("Cart item not found");

  await prisma.cartItem.delete({ where: { id: line.id } });
  return getCart(userId);
}

export async function clearCart(userId) {
  await prisma.cartItem.deleteMany({ where: { cart: { userId } } });
  return getCart(userId);
}

/** Merge a guest (localStorage) cart into the server cart after login. */
export async function mergeGuestCart(userId, items) {
  let cart = await ensureCart(userId);

  for (const entry of items) {
    try {
      // eslint-disable-next-line no-await-in-loop
      const menuItem = await resolveMenuItem(entry.menuItemId);
      // eslint-disable-next-line no-await-in-loop
      cart = await ensureCart(userId);
      const otherRestaurant = cart.items.find(
        (line) => line.menuItem.restaurantId !== menuItem.restaurantId
      );

      if (!otherRestaurant) {
        const existing = cart.items.find((line) => line.menuItemId === entry.menuItemId);
        if (existing) {
          // eslint-disable-next-line no-await-in-loop
          await prisma.cartItem.update({
            where: { id: existing.id },
            data: { quantity: Math.min(30, existing.quantity + entry.quantity) },
          });
        } else {
          // eslint-disable-next-line no-await-in-loop
          await prisma.cartItem.create({
            data: {
              cartId: cart.id,
              menuItemId: entry.menuItemId,
              quantity: Math.min(30, entry.quantity),
            },
          });
        }
      }
    } catch {
      // Skip items that are no longer available instead of failing the whole merge.
    }
  }

  return getCart(userId);
}

/** Recomputes cart money from live database prices (never trusts the client). */
export function priceCart(cart) {
  const lines = cart.items.map((line) => {
    const unitPrice =
      money(line.menuItem.price) +
      line.options.reduce((sum, option) => sum + money(option.priceDelta), 0);
    return {
      cartItemId: line.id,
      menuItemId: line.menuItemId,
      name: line.menuItem.name,
      quantity: line.quantity,
      unitPrice: Number(unitPrice.toFixed(2)),
      lineTotal: Number((unitPrice * line.quantity).toFixed(2)),
      notes: line.notes,
      customizations: line.options.map((option) => ({
        id: option.id,
        name: option.name,
        priceDelta: money(option.priceDelta),
      })),
    };
  });

  const subtotal = Number(
    lines.reduce((sum, line) => sum + line.lineTotal, 0).toFixed(2)
  );

  return { lines, subtotal };
}
