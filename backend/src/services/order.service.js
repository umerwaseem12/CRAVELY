import { prisma } from "../lib/prisma.js";
import { ApiError } from "../utils/ApiError.js";
import { ensureCart, priceCart } from "./cart.service.js";
import { generateOrderNumber } from "../utils/helpers.js";
import { money, serializeOrder } from "../utils/serialize.js";
import { assertRestaurantAccess, accessibleRestaurantIds } from "../utils/access.js";
import { env } from "../config/env.js";

export const EXPRESS_FEE = 150;

const TRANSITIONS = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PREPARING", "CANCELLED"],
  PREPARING: ["READY", "CANCELLED"],
  READY: ["OUT_FOR_DELIVERY", "CANCELLED"],
  OUT_FOR_DELIVERY: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
};

const orderInclude = {
  restaurant: { select: { id: true, name: true, slug: true, image: true, city: true } },
  items: true,
  payment: true,
  delivery: true,
  statusHistory: { orderBy: { createdAt: "asc" } },
};

function round(value) {
  return Number(value.toFixed(2));
}

async function resolveCoupon(code, restaurantId, subtotal) {
  if (!code) return { coupon: null, discount: 0 };

  const coupon = await prisma.coupon.findUnique({
    where: { code: code.toUpperCase() },
  });

  if (!coupon || !coupon.isActive) throw ApiError.badRequest("This coupon code is not valid");
  if (coupon.expiresAt && coupon.expiresAt.getTime() < Date.now()) {
    throw ApiError.badRequest("This coupon has expired");
  }
  if (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) {
    throw ApiError.badRequest("This coupon has reached its usage limit");
  }
  if (coupon.restaurantId && coupon.restaurantId !== restaurantId) {
    throw ApiError.badRequest("This coupon cannot be used for this restaurant");
  }
  if (money(coupon.minSubtotal) > subtotal) {
    throw ApiError.badRequest(
      `Add items worth Rs. ${money(coupon.minSubtotal)} to use this coupon`
    );
  }

  let discount =
    coupon.type === "PERCENT"
      ? (subtotal * money(coupon.value)) / 100
      : money(coupon.value);

  if (coupon.maxDiscount !== null) {
    discount = Math.min(discount, money(coupon.maxDiscount));
  }
  discount = Math.min(discount, subtotal);

  return { coupon, discount: round(discount) };
}

export async function checkout(userId, payload) {
  if (payload.paymentMethod && payload.paymentMethod !== "CASH_ON_DELIVERY") {
    throw ApiError.badRequest(
      "Online card / wallet payments are not enabled yet. Please choose Cash on Delivery."
    );
  }

  const cart = await ensureCart(userId);
  if (cart.items.length === 0) throw ApiError.badRequest("Your cart is empty");

  const restaurantIds = new Set(cart.items.map((line) => line.menuItem.restaurantId));
  if (restaurantIds.size > 1) {
    throw ApiError.conflict("Please order from one restaurant at a time");
  }

  const restaurant = cart.items[0].menuItem.restaurant;
  if (!restaurant.isActive || !restaurant.isApproved) {
    throw ApiError.badRequest("This restaurant is not accepting orders right now");
  }

  let addressId = payload.addressId || null;
  let deliveryAddress = payload.deliveryAddress || "";
  let city = payload.city || "";

  if (addressId) {
    const address = await prisma.address.findFirst({
      where: { id: addressId, userId },
    });
    if (!address) throw ApiError.badRequest("Selected address was not found");
    if (!deliveryAddress) {
      deliveryAddress = [address.line1, address.area].filter(Boolean).join(", ");
    }
    if (!city) city = address.city;
  }

  if (payload.deliveryMethod !== "PICKUP") {
    if (!deliveryAddress) throw ApiError.badRequest("Delivery address is required");
    if (!city) throw ApiError.badRequest("City is required");
  } else {
    deliveryAddress = "Pickup from restaurant";
    city = city || restaurant.city;
  }

  const { lines, subtotal } = priceCart(cart);

  if (subtotal < money(restaurant.minOrder)) {
    throw ApiError.badRequest(
      `Minimum order for ${restaurant.name} is Rs. ${money(restaurant.minOrder)}`
    );
  }

  const { coupon, discount } = await resolveCoupon(
    payload.couponCode,
    restaurant.id,
    subtotal
  );

  let deliveryFee = money(restaurant.deliveryFee);
  if (payload.deliveryMethod === "PICKUP") deliveryFee = 0;
  if (payload.deliveryMethod === "EXPRESS") deliveryFee += EXPRESS_FEE;

  const total = round(subtotal - discount + deliveryFee);
  const estimatedMinutes =
    payload.deliveryMethod === "EXPRESS"
      ? Math.max(15, restaurant.deliveryMinMinutes - 10)
      : restaurant.deliveryMaxMinutes;

  // Retry on the (very unlikely) order-number collision.
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const order = await prisma.$transaction(async (tx) => {
        const created = await tx.order.create({
          data: {
            orderNumber: generateOrderNumber(),
            userId,
            restaurantId: restaurant.id,
            addressId,
            couponId: coupon?.id,
            status: "PENDING",
            subtotal,
            deliveryFee,
            discount,
            total,
            customerName: payload.customerName,
            customerPhone: payload.customerPhone,
            deliveryAddress,
            city,
            notes: payload.notes,
            deliveryMethod: payload.deliveryMethod,
            estimatedMinutes,
            items: {
              create: lines.map((line) => ({
                menuItemId: line.menuItemId,
                name: line.name,
                unitPrice: line.unitPrice,
                quantity: line.quantity,
                lineTotal: line.lineTotal,
                customizations: line.customizations.length ? line.customizations : undefined,
              })),
            },
            payment: {
              create: {
                method: "CASH_ON_DELIVERY",
                status: "PENDING",
                amount: total,
              },
            },
            delivery: {
              create: {
                method: payload.deliveryMethod,
                fee: deliveryFee,
                status: "PENDING",
                estimatedMinutes,
              },
            },
            statusHistory: {
              create: { status: "PENDING", note: "Order placed", changedById: userId },
            },
          },
        });

        if (coupon) {
          await tx.coupon.update({
            where: { id: coupon.id },
            data: { usedCount: { increment: 1 } },
          });
        }

        await tx.cartItem.deleteMany({ where: { cartId: cart.id } });

        await tx.notification.create({
          data: {
            userId,
            orderId: created.id,
            title: "Order placed",
            body: `Your order ${created.orderNumber} at ${restaurant.name} has been placed.`,
          },
        });

        return created;
      });

      const fullOrder = await prisma.order.findUnique({
        where: { id: order.id },
        include: orderInclude,
      });

      return { order: serializeOrder(fullOrder) };
    } catch (error) {
      if (error?.code === "P2002" && attempt < 2) continue;
      throw error;
    }
  }

  throw new ApiError(500, "Could not place the order. Please try again.");
}

export async function validateCouponForCart(userId, code) {
  const cart = await ensureCart(userId);
  if (cart.items.length === 0) throw ApiError.badRequest("Your cart is empty");

  const restaurantId = cart.items[0].menuItem.restaurantId;
  const { subtotal } = priceCart(cart);
  const { coupon, discount } = await resolveCoupon(code, restaurantId, subtotal);

  return {
    code: coupon.code,
    type: coupon.type,
    value: money(coupon.value),
    discount,
    subtotal,
    description:
      coupon.type === "PERCENT"
        ? `${money(coupon.value)}% off this order`
        : `${money(coupon.value)} off this order`,
  };
}

export async function listMyOrders(userId, { status, page = 1, limit = 10 }) {
  const where = { userId, ...(status ? { status } : {}) };
  const [rows, total] = await Promise.all([
    prisma.order.findMany({
      where,
      include: orderInclude,
      orderBy: { placedAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.order.count({ where }),
  ]);

  return {
    orders: rows.map(serializeOrder),
    meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
}

export async function getOrder(user, orderId) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      ...orderInclude,
      restaurant: { select: { id: true, name: true, slug: true, image: true, city: true, address: true, phone: true } },
    },
  });

  if (!order) throw ApiError.notFound("Order not found");

  const isCustomer = order.userId === user.id;
  const isAdmin = user.role === "ADMIN";
  if (!isCustomer && !isAdmin) {
    await assertRestaurantAccess(user, order.restaurantId);
  }

  return { order: serializeOrder(order) };
}

export async function cancelOrder(user, orderId, note) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: { id: true, userId: true, status: true, orderNumber: true, restaurantId: true },
  });

  if (!order) throw ApiError.notFound("Order not found");
  if (order.userId !== user.id && user.role !== "ADMIN") {
    throw ApiError.forbidden("You can only cancel your own orders");
  }
  if (!["PENDING", "CONFIRMED"].includes(order.status)) {
    throw ApiError.badRequest("This order can no longer be cancelled");
  }

  await prisma.$transaction([
    prisma.order.update({ where: { id: order.id }, data: { status: "CANCELLED" } }),
    prisma.orderStatusHistory.create({
      data: {
        orderId: order.id,
        status: "CANCELLED",
        note: note || "Cancelled by customer",
        changedById: user.id,
      },
    }),
    prisma.notification.create({
      data: {
        userId: order.userId,
        orderId: order.id,
        title: "Order cancelled",
        body: `Your order ${order.orderNumber} has been cancelled.`,
      },
    }),
  ]);

  return getOrder(user, orderId);
}

export async function updateOrderStatus(user, orderId, status, note) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: {
      id: true,
      status: true,
      userId: true,
      restaurantId: true,
      orderNumber: true,
    },
  });

  if (!order) throw ApiError.notFound("Order not found");
  await assertRestaurantAccess(user, order.restaurantId);

  const isAdmin = user.role === "ADMIN";

  // Admins can set any status (including moving an order back, e.g. to PENDING).
  if (!isAdmin && order.status !== status) {
    const allowed = TRANSITIONS[order.status] || [];
    if (!allowed.includes(status)) {
      throw ApiError.badRequest(
        `An order that is ${order.status} cannot be moved to ${status}`
      );
    }
  }

  if (order.status === status) {
    return getOrder(user, orderId);
  }

  const historyNote = note || `Status changed to ${status}`;

  await prisma.$transaction(async (tx) => {
    await tx.order.update({ where: { id: order.id }, data: { status } });

    await tx.orderStatusHistory.create({
      data: {
        orderId: order.id,
        status,
        note: historyNote,
        changedById: user.id,
      },
    });

    if (status === "DELIVERED") {
      await tx.payment.updateMany({
        where: { orderId: order.id },
        data: { status: "PAID", paidAt: new Date() },
      });
      await tx.delivery.updateMany({
        where: { orderId: order.id },
        data: { status: "DELIVERED", deliveredAt: new Date() },
      });
    }

    if (status === "OUT_FOR_DELIVERY") {
      await tx.delivery.updateMany({
        where: { orderId: order.id },
        data: { status: "PICKED_UP" },
      });
    }

    if (status === "CANCELLED") {
      await tx.delivery.updateMany({
        where: { orderId: order.id },
        data: { status: "FAILED" },
      });
    }

    // Moving an order back to an active state resets payment/delivery flags.
    if (["PENDING", "CONFIRMED", "PREPARING", "READY"].includes(status)) {
      await tx.payment.updateMany({
        where: { orderId: order.id },
        data: { status: "PENDING", paidAt: null },
      });
      await tx.delivery.updateMany({
        where: { orderId: order.id },
        data: { status: "PENDING", deliveredAt: null },
      });
    }

    await tx.notification.create({
      data: {
        userId: order.userId,
        orderId: order.id,
        title: "Order update",
        body: `Order ${order.orderNumber} is now ${status.replaceAll("_", " ").toLowerCase()}.`,
      },
    });
  });

  return getOrder(user, orderId);
}

export async function deleteOrderByAdmin(orderId) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: { id: true, couponId: true },
  });
  if (!order) throw ApiError.notFound("Order not found");

  await prisma.$transaction(async (tx) => {
    await tx.notification.deleteMany({ where: { orderId: order.id } });
    await tx.orderStatusHistory.deleteMany({ where: { orderId: order.id } });
    await tx.payment.deleteMany({ where: { orderId: order.id } });
    await tx.delivery.deleteMany({ where: { orderId: order.id } });
    await tx.orderItem.deleteMany({ where: { orderId: order.id } });
    await tx.order.delete({ where: { id: order.id } });

    if (order.couponId) {
      await tx.coupon.updateMany({
        where: { id: order.couponId, usedCount: { gt: 0 } },
        data: { usedCount: { decrement: 1 } },
      });
    }
  });

  return { deleted: true, id: orderId };
}

export async function listOrdersForOwner(user, { status, restaurantId, page = 1, limit = 20 }) {
  const ids = await accessibleRestaurantIds(user);
  if (restaurantId) {
    await assertRestaurantAccess(user, restaurantId);
  }

  const where = {
    restaurantId: restaurantId ? restaurantId : { in: ids },
    ...(status ? { status } : {}),
  };

  const [rows, total] = await Promise.all([
    prisma.order.findMany({
      where,
      include: {
        ...orderInclude,
        user: { select: { id: true, name: true, phone: true } },
      },
      orderBy: { placedAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.order.count({ where }),
  ]);

  return {
    orders: rows.map(serializeOrder),
    meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
}

export async function paymentMethods() {
  return {
    methods: [
      {
        id: "CASH_ON_DELIVERY",
        label: "Cash on Delivery",
        enabled: true,
        description: "Pay the rider in cash when your food arrives.",
      },
      {
        id: "JAZZCASH",
        label: "JazzCash",
        enabled: false,
        description: "Coming soon — awaiting merchant credentials.",
      },
      {
        id: "EASYPAISA",
        label: "Easypaisa",
        enabled: false,
        description: "Coming soon — awaiting merchant credentials.",
      },
      {
        id: "CARD",
        label: "Debit / Credit Card",
        enabled: false,
        description: "Coming soon — awaiting a payment gateway.",
      },
    ],
    platformCommissionPercent: env.commissionPercent,
  };
}
