import { Router } from "express";
import * as controller from "../controllers/auth.controller.js";
import { authenticate } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { authLimiter } from "../middleware/rateLimit.js";
import {
  googleAuthSchema,
  loginSchema,
  registerSchema,
  resendOtpSchema,
  verifyOtpSchema,
} from "../validators/schemas.js";

const router = Router();

router.post("/register", authLimiter, validate({ body: registerSchema }), controller.register);
router.post("/verify-otp", authLimiter, validate({ body: verifyOtpSchema }), controller.verifyOtp);
router.post("/resend-otp", authLimiter, validate({ body: resendOtpSchema }), controller.resendOtp);
router.post("/login", authLimiter, validate({ body: loginSchema }), controller.login);
router.post("/google", authLimiter, validate({ body: googleAuthSchema }), controller.google);
router.get("/me", authenticate, controller.me);
router.post("/logout", authenticate, controller.logout);

export default router;
