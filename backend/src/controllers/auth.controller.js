import * as authService from "../services/auth.service.js";

export async function register(req, res) {
  const result = await authService.register(req.valid.body);
  res.status(201).json({ success: true, ...result });
}

export async function verifyOtp(req, res) {
  const result = await authService.verifyEmailOtp(req.valid.body);
  res.status(201).json({ success: true, ...result });
}

export async function resendOtp(req, res) {
  const result = await authService.resendOtp(req.valid.body);
  res.json({ success: true, ...result });
}

export async function login(req, res) {
  const result = await authService.login(req.valid.body);
  res.json({ success: true, ...result });
}

export async function google(req, res) {
  const result = await authService.loginWithGoogle(req.valid.body);
  res.json({ success: true, ...result });
}

export async function me(req, res) {
  const user = await authService.getProfile(req.user.id);
  res.json({ success: true, user });
}

export async function logout(req, res) {
  // Tokens are stateless; the client discards its token. Kept for API symmetry.
  res.json({ success: true, message: "Signed out" });
}
