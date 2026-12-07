import * as ownerService from "../services/owner.service.js";
import * as orderService from "../services/order.service.js";

export async function context(req, res) {
  const result = await ownerService.getOwnerContext(req.user);
  res.json({ success: true, ...result });
}

export async function updateRestaurant(req, res) {
  const result = await ownerService.updateRestaurant(
    req.user,
    req.params.id,
    req.valid.body
  );
  res.json({ success: true, ...result });
}

export async function stats(req, res) {
  const result = await ownerService.getOwnerStats(req.user);
  res.json({ success: true, ...result });
}

export async function categories(req, res) {
  const categories = await ownerService.listCategories(req.user, req.params.id);
  res.json({ success: true, categories });
}

export async function createCategory(req, res) {
  const category = await ownerService.createCategory(
    req.user,
    req.params.id,
    req.valid.body
  );
  res.status(201).json({ success: true, category });
}

export async function updateCategory(req, res) {
  const category = await ownerService.updateCategory(
    req.user,
    req.params.categoryId,
    req.valid.body
  );
  res.json({ success: true, category });
}

export async function deleteCategory(req, res) {
  const result = await ownerService.deleteCategory(req.user, req.params.categoryId);
  res.json({ success: true, ...result });
}

export async function menu(req, res) {
  const result = await ownerService.listMenuItems(req.user, req.params.id);
  res.json({ success: true, ...result });
}

export async function createMenuItem(req, res) {
  const result = await ownerService.createMenuItem(
    req.user,
    req.params.id,
    req.valid.body
  );
  res.status(201).json({ success: true, ...result });
}

export async function updateMenuItem(req, res) {
  const result = await ownerService.updateMenuItem(
    req.user,
    req.params.itemId,
    req.valid.body
  );
  res.json({ success: true, ...result });
}

export async function deleteMenuItem(req, res) {
  const result = await ownerService.deleteMenuItem(req.user, req.params.itemId);
  res.json({ success: true, ...result });
}

export async function orders(req, res) {
  const result = await orderService.listOrdersForOwner(req.user, {
    status: req.query.status,
    restaurantId: req.query.restaurantId,
    page: Number(req.query.page) || 1,
    limit: Math.min(50, Number(req.query.limit) || 20),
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
