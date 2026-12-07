import { z } from "zod";
import { Router } from "express";
import * as controller from "../controllers/orders.controller.js";
import { authenticate, requireRole } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { writeLimiter } from "../middleware/rateLimit.js";
import { checkoutSchema, orderStatusSchema } from "../validators/schemas.js";

const router = Router();
const idParam = z.object({ id: z.string().uuid() });
const cancelSchema = z.object({ note: z.string().trim().max(300).optional() });

router.use(authenticate);

router.get("/meta/payment-methods", controller.paymentMethods);
router.post(
  "/meta/validate-coupon",
  validate({ body: z.object({ code: z.string().trim().min(3).max(30) }) }),
  controller.validateCoupon
);
router.post("/", writeLimiter, validate({ body: checkoutSchema }), controller.checkout);
router.get("/", controller.listMine);
router.get("/:id", validate({ params: idParam }), controller.getOne);
router.patch(
  "/:id/cancel",
  validate({ params: idParam, body: cancelSchema }),
  controller.cancel
);
router.patch(
  "/:id/status",
  requireRole("RESTAURANT_OWNER", "ADMIN"),
  validate({ params: idParam, body: orderStatusSchema }),
  controller.updateStatus
);

export default router;
