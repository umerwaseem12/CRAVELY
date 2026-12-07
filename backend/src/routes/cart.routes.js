import { z } from "zod";
import { Router } from "express";
import * as controller from "../controllers/cart.controller.js";
import { authenticate } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { writeLimiter } from "../middleware/rateLimit.js";
import {
  addCartItemSchema,
  mergeCartSchema,
  updateCartItemSchema,
} from "../validators/schemas.js";

const router = Router();
const idParam = z.object({ id: z.string().uuid() });

router.use(authenticate);

router.get("/", controller.get);
router.post("/items", writeLimiter, validate({ body: addCartItemSchema }), controller.addItem);
router.patch(
  "/items/:id",
  validate({ params: idParam, body: updateCartItemSchema }),
  controller.updateItem
);
router.delete("/items/:id", validate({ params: idParam }), controller.removeItem);
router.post("/merge", validate({ body: mergeCartSchema }), controller.merge);
router.delete("/", controller.clear);

export default router;
