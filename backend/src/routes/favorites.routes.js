import { z } from "zod";
import { Router } from "express";
import * as controller from "../controllers/favorites.controller.js";
import { authenticate } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { favoriteSchema } from "../validators/schemas.js";

const router = Router();

router.use(authenticate);

router.get("/", controller.list);
router.post("/toggle", validate({ body: favoriteSchema }), controller.toggle);
router.delete(
  "/:id",
  validate({ params: z.object({ id: z.string().uuid() }) }),
  controller.remove
);

export default router;
