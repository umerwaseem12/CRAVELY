import * as orderService from "../services/order.service.js";

export async function checkout(req, res) {
  const result = await orderService.checkout(req.user.id, req.valid.body);
  res.status(201).json({ success: true, ...result });
}

export async function listMine(req, res) {
  const result = await orderService.listMyOrders(req.user.id, {
    status: req.query.status,
    page: Number(req.query.page) || 1,
    limit: Math.min(50, Number(req.query.limit) || 10),
  });
  res.json({ success: true, ...result });
}

export async function getOne(req, res) {
  const result = await orderService.getOrder(req.user, req.params.id);
  res.json({ success: true, ...result });
}

export async function cancel(req, res) {
  const result = await orderService.cancelOrder(
    req.user,
    req.params.id,
    req.valid.body?.note
  );
  res.json({ success: true, ...result });
}

export async function updateStatus(req, res) {
  const result = await orderService.updateOrderStatus(
    req.user,
    req.params.id,
    req.valid.body.status,
    req.valid.body.note
  );
  res.json({ success: true, ...result });
}

export async function validateCoupon(req, res) {
  const result = await orderService.validateCouponForCart(
    req.user.id,
    req.valid.body.code
  );
  res.json({ success: true, ...result });
}

export async function paymentMethods(req, res) {
  const result = await orderService.paymentMethods();
  res.json({ success: true, ...result });
}
