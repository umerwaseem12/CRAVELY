import { Router } from "express";
import * as controller from "../controllers/restaurants.controller.js";
import * as reviews from "../controllers/reviews.controller.js";
import { authenticate, optionalAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { writeLimiter } from "../middleware/rateLimit.js";
import { restaurantQuerySchema, reviewSchema } from "../validators/schemas.js";

const router = Router();

router.get("/", validate({ query: restaurantQuerySchema }), controller.list);
router.get("/cities", controller.cities);
router.get("/categories", controller.categories);
router.get("/search", controller.search);

router.get("/:idOrSlug/reviews", reviews.listForRestaurant);
router.post(
  "/:idOrSlug/reviews",
  authenticate,
  writeLimiter,
  validate({ body: reviewSchema }),
  reviews.create
);

router.get("/:idOrSlug/menu", controller.menu);
router.get("/:idOrSlug", optionalAuth, controller.getOne);

export default router;
