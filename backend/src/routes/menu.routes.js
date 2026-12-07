import { z } from "zod";
import { Router } from "express";
import * as controller from "../controllers/restaurants.controller.js";
import { validate } from "../middleware/validate.js";

const router = Router();

router.get(
  "/:id",
  validate({ params: z.object({ id: z.string().uuid() }) }),
  controller.menuItem
);

export default router;
