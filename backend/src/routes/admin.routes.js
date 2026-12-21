import { z } from "zod";
import { Router } from "express";
import * as controller from "../controllers/admin.controller.js";
import * as contactController from "../controllers/contact.controller.js";
import * as blogController from "../controllers/blog.controller.js";
import { authenticate, requireRole } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { adminLimiter, uploadLimiter } from "../middleware/rateLimit.js";
import { singleImageUpload } from "../middleware/upload.js";
import {
  adminUserUpdateSchema,
  blogAdminQuerySchema,
  blogPostSchema,
  blogPostUpdateSchema,
  contactReplySchema,
  couponSchema,
  orderStatusSchema,
  restaurantModerationSchema,
  settingsSchema,
} from "../validators/schemas.js";

const router = Router();
const idParam = z.object({ id: z.string().uuid() });

router.use(adminLimiter, authenticate, requireRole("ADMIN"));

router.get("/stats", controller.stats);

router.get("/users", controller.users);
router.patch(
  "/users/:id",
  validate({ params: idParam, body: adminUserUpdateSchema }),
  controller.updateUser
);

router.get("/restaurants", controller.restaurants);
router.patch(
  "/restaurants/:id",
  validate({ params: idParam, body: restaurantModerationSchema }),
  controller.moderateRestaurant
);

router.get("/orders", controller.orders);
router.patch(
  "/orders/:id/status",
  validate({ params: idParam, body: orderStatusSchema }),
  controller.updateOrderStatus
);
router.delete("/orders/:id", validate({ params: idParam }), controller.deleteOrder);

router.get("/reviews", controller.reviews);
router.get("/contact-messages", contactController.list);
router.delete("/contact-messages/:id", validate({ params: idParam }), contactController.remove);
router.post(
  "/contact-messages/:id/reply",
  validate({ params: idParam, body: contactReplySchema }),
  contactController.reply
);
router.patch(
  "/reviews/:id",
  validate({ params: idParam, body: z.object({ isHidden: z.boolean() }) }),
  controller.setReviewVisibility
);

router.get("/coupons", controller.coupons);
router.post("/coupons", validate({ body: couponSchema }), controller.createCoupon);
router.patch(
  "/coupons/:id",
  validate({ params: idParam, body: couponSchema.partial() }),
  controller.updateCoupon
);
router.delete("/coupons/:id", validate({ params: idParam }), controller.deleteCoupon);

router.get("/settings", controller.settings);
router.put("/settings", validate({ body: settingsSchema }), controller.updateSettings);

/* ---------------------------------- blog --------------------------------- */

router.get("/blog", validate({ query: blogAdminQuerySchema }), blogController.adminList);
router.post("/blog", validate({ body: blogPostSchema }), blogController.adminCreate);
router.post("/blog/upload", uploadLimiter, singleImageUpload, blogController.adminUpload);
router.get("/blog/:id", validate({ params: idParam }), blogController.adminGet);
router.put(
  "/blog/:id",
  validate({ params: idParam, body: blogPostUpdateSchema }),
  blogController.adminUpdate
);
router.delete("/blog/:id", validate({ params: idParam }), blogController.adminDelete);

export default router;
