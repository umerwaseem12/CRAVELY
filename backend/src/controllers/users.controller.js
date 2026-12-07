import * as authService from "../services/auth.service.js";
import * as addressService from "../services/address.service.js";

export async function updateMe(req, res) {
  const user = await authService.updateProfile(req.user.id, req.valid.body);
  res.json({ success: true, user });
}

export async function changePassword(req, res) {
  const result = await authService.changePassword(req.user.id, req.valid.body);
  res.json({ success: true, ...result });
}

export async function listAddresses(req, res) {
  const addresses = await addressService.listAddresses(req.user.id);
  res.json({ success: true, addresses });
}

export async function createAddress(req, res) {
  const address = await addressService.createAddress(req.user.id, req.valid.body);
  res.status(201).json({ success: true, address });
}

export async function updateAddress(req, res) {
  const address = await addressService.updateAddress(
    req.user.id,
    req.params.id,
    req.valid.body
  );
  res.json({ success: true, address });
}

export async function deleteAddress(req, res) {
  const result = await addressService.deleteAddress(req.user.id, req.params.id);
  res.json({ success: true, ...result });
}
