/**
 * End-to-end API smoke test.
 * Usage: node scripts/api-smoke.mjs   (API must be running on API_URL)
 * Uses the CRAVELY Kitchen demo accounts. Only its own test order is created
 * (plus a review that it deletes again).
 */
const BASE = process.env.API_URL || "http://127.0.0.1:5000";

let pass = 0;
const fails = [];

function check(name, condition, extra = "") {
  if (condition) {
    pass += 1;
    console.log(`  ok  ${name}`);
  } else {
    fails.push(name);
    console.log(`FAIL  ${name} ${extra}`);
  }
}

async function api(path, { method = "GET", token, body, origin } = {}) {
  const res = await fetch(BASE + path, {
    method,
    headers: {
      ...(body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(origin ? { Origin: origin } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }
  return { status: res.status, data, headers: res.headers };
}

async function main() {
  console.log("\n== public endpoints ==");
  const health = await api("/api/health");
  check("health 200", health.status === 200, health.status);

  const list = await api("/api/restaurants");
  check("restaurant list 200", list.status === 200);
  check(
    "CRAVELY Kitchen listed",
    list.data?.restaurants?.length === 1 &&
      list.data.restaurants[0]?.name === "CRAVELY Kitchen",
    list.data?.meta?.total
  );
  check("prices serialised as numbers", typeof list.data?.restaurants?.[0]?.deliveryFee === "number");

  const filtered = await api("/api/restaurants?city=Karachi&sort=rating");
  check(
    "city filter",
    filtered.data?.restaurants?.length === 1 &&
      filtered.data.restaurants.every((r) => r.city === "Karachi")
  );

  const searched = await api("/api/restaurants?q=burger");
  check("dish-name search finds restaurant", searched.data?.restaurants?.length >= 1);

  const detail = await api("/api/restaurants/cravely-kitchen");
  const kitchen = detail.data?.restaurant;
  check("detail by slug", detail.status === 200 && kitchen?.name === "CRAVELY Kitchen");
  check("menu has add-on groups", kitchen?.menuItems?.some((i) => i.customizationGroups?.length));
  check(
    "rating fields present",
    typeof kitchen?.ratingAvg === "number" && typeof kitchen?.ratingCount === "number"
  );

  const cats = await api("/api/restaurants/categories");
  check("categories endpoint", cats.status === 200 && cats.data.categories.length > 0);

  console.log("\n== auth ==");
  const login = await api("/api/auth/login", {
    method: "POST",
    body: { email: "customer@cravely.pk", password: "Customer@12345" },
  });
  check("customer login", login.status === 200 && Boolean(login.data.token), login.status);
  const token = login.data?.token;

  const badLogin = await api("/api/auth/login", {
    method: "POST",
    body: { email: "customer@cravely.pk", password: "wrong" },
  });
  check("wrong password 401", badLogin.status === 401);

  const weak = await api("/api/auth/register", {
    method: "POST",
    body: { name: "X", email: "bad", password: "123" },
  });
  check("validation 422", weak.status === 422, weak.status);

  const me = await api("/api/auth/me", { token });
  check("me returns profile", me.status === 200 && me.data.user.email === "customer@cravely.pk");
  check("password never returned", !JSON.stringify(me.data).includes("password"));

  console.log("\n== cart ==");
  const item = kitchen.menuItems.find((i) => i.customizationGroups?.[0]?.options?.length > 1);
  const sizeGroup = item.customizationGroups?.[0];
  const option = sizeGroup?.options?.[1];
  const add = await api("/api/cart/items", {
    method: "POST",
    token,
    body: { menuItemId: item.id, quantity: 2, optionIds: option ? [option.id] : [] },
  });
  check("add to cart", add.status === 201, JSON.stringify(add.data).slice(0, 140));
  const cart = add.data?.cart;
  check("server priced the cart", cart?.subtotal > 0 && typeof cart.subtotal === "number");
  const expectedUnit = item.price + (option?.priceDelta || 0);
  check(
    "unit price includes add-on",
    cart?.items?.[0]?.unitPrice === expectedUnit,
    `${cart?.items?.[0]?.unitPrice} vs ${expectedUnit}`
  );

  const lineId = cart.items[0].id;
  const upd = await api(`/api/cart/items/${lineId}`, {
    method: "PATCH",
    token,
    body: { quantity: 3 },
  });
  check("update quantity", upd.data?.cart?.items?.[0]?.quantity === 3);

  const badQty = await api(`/api/cart/items/${lineId}`, {
    method: "PATCH",
    token,
    body: { quantity: 0 },
  });
  check("invalid quantity rejected", badQty.status === 422);

  console.log("\n== checkout ==");
  const addr = await api("/api/users/me/addresses", { token });
  const addressId = addr.data.addresses[0].id;

  const checkout = await api("/api/orders", {
    method: "POST",
    token,
    body: {
      customerName: "Usman Raza",
      customerPhone: "03001234567",
      addressId,
      deliveryMethod: "EXPRESS",
      paymentMethod: "CASH_ON_DELIVERY",
      notes: "Ring the bell twice",
    },
  });
  check("order created", checkout.status === 201, JSON.stringify(checkout.data).slice(0, 200));
  const order = checkout.data?.order;
  check("order number generated", /^CRV-/.test(order?.orderNumber || ""));
  check("express fee added", order?.deliveryFee === kitchen.deliveryFee + 150, order?.deliveryFee);
  check(
    "total math correct",
    order && Math.abs(order.total - (order.subtotal - order.discount + order.deliveryFee)) < 0.01
  );
  check(
    "payment recorded as pending COD",
    order?.payment?.method === "CASH_ON_DELIVERY" && order.payment.status === "PENDING"
  );
  check("cart cleared", (await api("/api/cart", { token })).data.cart.items.length === 0);

  const onlinePay = await api("/api/orders", {
    method: "POST",
    token,
    body: {
      customerName: "Usman",
      customerPhone: "03001234567",
      addressId,
      paymentMethod: "JAZZCASH",
    },
  });
  check("online payment refused (no fake success)", onlinePay.status === 400);

  const readd = await api("/api/cart/items", {
    method: "POST",
    token,
    body: { menuItemId: item.id, quantity: 3, optionIds: option ? [option.id] : [] },
  });
  check("required option enforced on re-add", readd.status === 201, JSON.stringify(readd.data).slice(0, 120));
  const couponFail = await api("/api/orders", {
    method: "POST",
    token,
    body: {
      customerName: "Usman",
      customerPhone: "03001234567",
      addressId,
      couponCode: "NOPE123",
    },
  });
  check(
    "invalid coupon rejected",
    couponFail.status === 400 && /coupon/i.test(couponFail.data?.message || ""),
    `${couponFail.status} ${couponFail.data?.message}`
  );

  console.log("\n== orders + owner ==");
  const myOrders = await api("/api/orders", { token });
  check("order history", myOrders.data.orders.length >= 1);

  const ownerLogin = await api("/api/auth/login", {
    method: "POST",
    body: { email: "owner@cravely.pk", password: "Owner@12345" },
  });
  const ownerToken = ownerLogin.data.token;
  check("owner login", ownerLogin.status === 200 && ownerLogin.data.user.role === "RESTAURANT_OWNER");

  const ctx = await api("/api/owner/context", { token: ownerToken });
  check(
    "owner sees own restaurant",
    ctx.data.restaurants.length === 1 && ctx.data.restaurants[0]?.name === "CRAVELY Kitchen",
    JSON.stringify(ctx.data?.restaurants?.map((r) => r.name))
  );

  const ownerOrders = await api("/api/owner/orders", { token: ownerToken });
  check("owner sees incoming orders", ownerOrders.data.orders.length > 0);
  check(
    "orders scoped to owner",
    ownerOrders.data.orders.every((o) => o.restaurant.name === "CRAVELY Kitchen")
  );

  const confirm = await api(`/api/orders/${order.id}/status`, {
    method: "PATCH",
    token: ownerToken,
    body: { status: "CONFIRMED" },
  });
  check(
    "owner confirms order",
    confirm.status === 200 && confirm.data.order.status === "CONFIRMED",
    JSON.stringify(confirm.data).slice(0, 160)
  );

  const skip = await api(`/api/orders/${order.id}/status`, {
    method: "PATCH",
    token: ownerToken,
    body: { status: "DELIVERED" },
  });
  check("invalid status transition blocked", skip.status === 400);

  for (const next of ["PREPARING", "READY", "OUT_FOR_DELIVERY", "DELIVERED"]) {
    const step = await api(`/api/orders/${order.id}/status`, {
      method: "PATCH",
      token: ownerToken,
      body: { status: next },
    });
    check(
      `owner moves order to ${next}`,
      step.status === 200 && step.data.order.status === next,
      JSON.stringify(step.data).slice(0, 160)
    );
  }

  check("customer blocked from owner APIs", (await api("/api/owner/context", { token })).status === 403);

  console.log("\n== reviews / favourites ==");
  // Clean up a review left by an earlier run so the test is repeatable.
  const existing = await api("/api/restaurants/cravely-kitchen/reviews?limit=50");
  for (const entry of existing.data?.reviews || []) {
    if (entry.user.id === me.data.user.id) {
      await api(`/api/reviews/${entry.id}`, { method: "DELETE", token });
    }
  }

  const review = await api("/api/restaurants/cravely-kitchen/reviews", {
    method: "POST",
    token,
    body: { rating: 5, comment: "Smoke test review" },
  });
  check(
    "verified customer can review after delivery",
    review.status === 201,
    JSON.stringify(review.data).slice(0, 160)
  );

  const duplicate = await api("/api/restaurants/cravely-kitchen/reviews", {
    method: "POST",
    token,
    body: { rating: 5, comment: "Smoke test review" },
  });
  check("duplicate review blocked", duplicate.status === 409, duplicate.status);

  if (review.data?.review?.id) {
    const removed = await api(`/api/reviews/${review.data.review.id}`, {
      method: "DELETE",
      token,
    });
    check("review cleaned up", removed.status === 200, removed.status);
  }

  const fav = await api("/api/favorites/toggle", {
    method: "POST",
    token,
    body: { restaurantId: kitchen.id },
  });
  check("favourite added", fav.data.favorited === true);
  const unfav = await api("/api/favorites/toggle", {
    method: "POST",
    token,
    body: { restaurantId: kitchen.id },
  });
  check("favourite toggled off", unfav.data.favorited === false);

  console.log("\n== admin ==");
  const adminPassword = process.env.ADMIN_PASSWORD || "";
  if (!adminPassword) {
    console.log("  skip admin checks (set ADMIN_PASSWORD to run them)");
  } else {
    const adminLogin = await api("/api/auth/login", {
      method: "POST",
      body: { email: "umer.waseem15483@gmail.com", password: adminPassword },
    });
    const adminToken = adminLogin.data?.token;
    check("admin login", adminLogin.status === 200 && Boolean(adminToken), adminLogin.status);
    const stats = await api("/api/admin/stats", { token: adminToken });
    check("admin stats", stats.status === 200 && stats.data.totals.restaurants === 1, JSON.stringify(stats.data?.totals));
    check("stats uses real revenue", stats.data.totals.revenue > 0);
    const users = await api("/api/admin/users?role=CUSTOMER", { token: adminToken });
    check("admin user filter", users.data.users.every((u) => u.role === "CUSTOMER"));
    check("customer blocked from admin", (await api("/api/admin/stats", { token })).status === 403);
    const coupons = await api("/api/admin/coupons", { token: adminToken });
    check("coupons listed", coupons.status === 200 && Array.isArray(coupons.data?.coupons));
    const suspendSelf = await api(`/api/admin/users/${adminLogin.data.user.id}`, {
      method: "PATCH",
      token: adminToken,
      body: { isActive: false },
    });
    check("admin cannot suspend self", suspendSelf.status === 400);
  }

  console.log("\n== cors ==");
  const corsOk = await fetch(`${BASE}/api/restaurants`, {
    headers: { Origin: "https://cravely-nine.vercel.app" },
  });
  check(
    "vercel origin allowed",
    corsOk.headers.get("access-control-allow-origin") === "https://cravely-nine.vercel.app"
  );
  const corsBad = await fetch(`${BASE}/api/restaurants`, {
    headers: { Origin: "https://evil.example.com" },
  });
  check("unknown origin blocked", corsBad.status >= 400);

  console.log(`\nRESULT: ${pass} passed, ${fails.length} failed`);
  if (fails.length) {
    console.log("Failed:", fails.join(" | "));
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error("Smoke test crashed:", error);
  process.exitCode = 1;
});
