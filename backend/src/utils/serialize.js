/** Prisma Decimal -> number for JSON responses. */
export function money(value) {
  if (value === null || value === undefined) return 0;
  if (typeof value === "object" && typeof value.toFixed === "function") {
    return Number(value.toFixed(2));
  }
  return Number(value);
}

export function moneyString(value) {
  return money(value).toFixed(2);
}

export function serializeRestaurant(restaurant) {
  if (!restaurant) return null;
  const {
    deliveryFee,
    minOrder,
    ratingAvg,
    _count,
    menuItems,
    categories,
    ...rest
  } = restaurant;

  return {
    ...rest,
    deliveryFee: money(deliveryFee),
    minOrder: money(minOrder),
    ratingAvg: money(ratingAvg),
    ratingCount: rest.ratingCount ?? 0,
    ...(_count ? { counts: _count } : {}),
    ...(menuItems ? { menuItems: menuItems.map(serializeMenuItem) } : {}),
    ...(categories ? { categories } : {}),
  };
}

export function serializeMenuItem(item) {
  if (!item) return null;
  const { price, compareAtPrice, customizationGroups, ...rest } = item;

  return {
    ...rest,
    price: money(price),
    compareAtPrice: compareAtPrice === null ? null : money(compareAtPrice),
    ...(customizationGroups
      ? {
          customizationGroups: customizationGroups.map((group) => ({
            ...group,
            options: group.options.map((option) => ({
              ...option,
              priceDelta: money(option.priceDelta),
            })),
          })),
        }
      : {}),
  };
}

export function serializeCart(cart) {
  if (!cart) return { items: [], subtotal: 0, itemCount: 0 };
  const items = cart.items.map((line) => {
    const options = line.options || [];
    const unitPrice = money(line.menuItem.price) +
      options.reduce((sum, option) => sum + money(option.priceDelta), 0);
    return {
      id: line.id,
      menuItemId: line.menuItemId,
      quantity: line.quantity,
      notes: line.notes,
      unitPrice,
      lineTotal: Number((unitPrice * line.quantity).toFixed(2)),
      options: options.map((option) => ({
        id: option.id,
        name: option.name,
        priceDelta: money(option.priceDelta),
      })),
      menuItem: serializeMenuItem(line.menuItem),
      restaurant: line.menuItem.restaurant
        ? {
            id: line.menuItem.restaurant.id,
            name: line.menuItem.restaurant.name,
            deliveryFee: money(line.menuItem.restaurant.deliveryFee),
            slug: line.menuItem.restaurant.slug,
          }
        : null,
    };
  });

  const subtotal = items.reduce((sum, line) => sum + line.lineTotal, 0);
  const itemCount = items.reduce((sum, line) => sum + line.quantity, 0);

  return {
    id: cart.id,
    items,
    subtotal: Number(subtotal.toFixed(2)),
    itemCount,
  };
}

export function serializeOrder(order) {
  if (!order) return null;
  const {
    subtotal,
    deliveryFee,
    discount,
    total,
    items,
    payment,
    delivery,
    statusHistory,
    ...rest
  } = order;

  return {
    ...rest,
    subtotal: money(subtotal),
    deliveryFee: money(deliveryFee),
    discount: money(discount),
    total: money(total),
    ...(items
      ? {
          items: items.map((item) => ({
            ...item,
            unitPrice: money(item.unitPrice),
            lineTotal: money(item.lineTotal),
          })),
        }
      : {}),
    ...(payment ? { payment: { ...payment, amount: money(payment.amount) } } : {}),
    ...(delivery ? { delivery: { ...delivery, fee: money(delivery.fee) } } : {}),
    ...(statusHistory ? { statusHistory } : {}),
  };
}
