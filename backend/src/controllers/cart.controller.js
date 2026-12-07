import * as cartService from "../services/cart.service.js";

export async function get(req, res) {
  const cart = await cartService.getCart(req.user.id);
  res.json({ success: true, cart });
}

export async function addItem(req, res) {
  const cart = await cartService.addItem(req.user.id, req.valid.body);
  res.status(201).json({ success: true, cart });
}

export async function updateItem(req, res) {
  const cart = await cartService.updateItem(
    req.user.id,
    req.params.id,
    req.valid.body.quantity
  );
  res.json({ success: true, cart });
}

export async function removeItem(req, res) {
  const cart = await cartService.removeItem(req.user.id, req.params.id);
  res.json({ success: true, cart });
}

export async function clear(req, res) {
  const cart = await cartService.clearCart(req.user.id);
  res.json({ success: true, cart });
}

export async function merge(req, res) {
  const cart = await cartService.mergeGuestCart(req.user.id, req.valid.body.items);
  res.json({ success: true, cart });
}
