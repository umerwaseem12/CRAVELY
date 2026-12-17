import * as adminService from "../services/admin.service.js";
import * as reviewService from "../services/review.service.js";
import * as orderService from "../services/order.service.js";

function parseBoolean(value) {
  if (value === "true") return true;
  if (value === "false") return false;
  return undefined;
}

export async function stats(req, res) {
  const result = await adminService.getPlatformStats();
  res.json({ success: true, ...result });
}

export async function users(req, res) {
  const result = await adminService.listUsers({
    page: Number(req.query.page) || 1,
    limit: Math.min(50, Number(req.query.limit) || 20),
    role: req.query.role,
    search: req.query.search,
  });
  res.json({ success: true, ...result });
}

export async function updateUser(req, res) {
  const result = await adminService.updateUser(req.user, req.params.id, req.valid.body);
  res.json({ success: true, ...result });
}

export async function restaurants(req, res) {
  const result = await adminService.listRestaurants({
    page: Number(req.query.page) || 1,
    limit: Math.min(50, Number(req.query.limit) || 20),
    search: req.query.search,
    approved: parseBoolean(req.query.approved),
  });
  res.json({ success: true, ...result });
}

export async function moderateRestaurant(req, res) {
  const result = await adminService.moderateRestaurant(
    req.params.id,
    req.valid.body
  );
  res.json({ success: true, ...result });
}

export async function orders(req, res) {
  const result = await adminService.listAllOrders({
    page: Number(req.query.page) || 1,
    limit: Math.min(50, Number(req.query.limit) || 20),
    status: req.query.status,
    restaurantId: req.query.restaurantId,
  });
  res.json({ success: true, ...result });
}

export async function updateOrderStatus(req, res) {
  const result = await orderService.updateOrderStatus(
    req.user,
    req.params.id,
    req.valid.body.status,
    req.valid.body.note
  );
  res.json({ success: true, ...result });
}

export async function deleteOrder(req, res) {
  const result = await orderService.deleteOrderByAdmin(req.params.id);
  res.json({ success: true, ...result });
}

export async function reviews(req, res) {
  const result = await adminService.listAllReviews({
    page: Number(req.query.page) || 1,
    limit: Math.min(50, Number(req.query.limit) || 20),
    hidden: parseBoolean(req.query.hidden),
  });
  res.json({ success: true, ...result });
}

export async function setReviewVisibility(req, res) {
  const review = await reviewService.setReviewVisibility(
    req.params.id,
    req.valid.body.isHidden
  );
  res.json({ success: true, review });
}

export async function coupons(req, res) {
  const result = await adminService.listCoupons();
  res.json({ success: true, ...result });
}

export async function createCoupon(req, res) {
  const result = await adminService.createCoupon(req.valid.body);
  res.status(201).json({ success: true, ...result });
}

export async function updateCoupon(req, res) {
  const result = await adminService.updateCoupon(req.params.id, req.valid.body);
  res.json({ success: true, ...result });
}

export async function deleteCoupon(req, res) {
  const result = await adminService.deleteCoupon(req.params.id);
  res.json({ success: true, ...result });
}

export async function settings(req, res) {
  const settings = await adminService.getSettings();
  res.json({ success: true, settings });
}

export async function updateSettings(req, res) {
  const settings = await adminService.updateSettings(req.valid.body);
  res.json({ success: true, settings });
}
