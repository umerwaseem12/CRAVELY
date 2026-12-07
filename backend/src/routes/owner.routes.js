import { z } from "zod";
import { Router } from "express";
import * as controller from "../controllers/owner.controller.js";
import { authenticate, requireRole } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import {
  menuCategorySchema,
  menuItemSchema,
  menuItemUpdateSchema,
  orderStatusSchema,
  restaurantUpdateSchema,
} from "../validators/schemas.js";

const router = Router();
const idParam = z.object({ id: z.string().uuid() });

router.use(authenticate, requireRole("RESTAURANT_OWNER", "ADMIN"));

router.get("/context", controller.context);
router.get("/stats", controller.stats);

router.patch(
  "/restaurants/:id",
  validate({ params: idParam, body: restaurantUpdateSchema }),
  controller.updateRestaurant
);

router.get("/restaurants/:id/categories", validate({ params: idParam }), controller.categories);
router.post(
  "/restaurants/:id/categories",
  validate({ params: idParam, body: menuCategorySchema }),
  controller.createCategory
);
router.patch(
  "/categories/:categoryId",
  validate({
    params: z.object({ categoryId: z.string().uuid() }),
    body: menuCategorySchema.partial(),
  }),
  controller.updateCategory
);
router.delete(
  "/categories/:categoryId",
  validate({ params: z.object({ categoryId: z.string().uuid() }) }),
  controller.deleteCategory
);

router.get("/restaurants/:id/menu", validate({ params: idParam }), controller.menu);
router.post(
  "/restaurants/:id/menu",
  validate({ params: idParam, body: menuItemSchema }),
  controller.createMenuItem
);
router.patch(
  "/menu/:itemId",
  validate({
    params: z.object({ itemId: z.string().uuid() }),
    body: menuItemUpdateSchema,
  }),
  controller.updateMenuItem
);
router.delete(
  "/menu/:itemId",
  validate({ params: z.object({ itemId: z.string().uuid() }) }),
  controller.deleteMenuItem
);

router.get("/orders", controller.orders);
router.patch(
  "/orders/:id/status",
  validate({ params: idParam, body: orderStatusSchema }),
  controller.updateOrderStatus
);

export default router;
