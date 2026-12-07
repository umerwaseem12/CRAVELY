import { z } from "zod";
import { Router } from "express";
import * as controller from "../controllers/reviews.controller.js";
import { authenticate } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";

const router = Router();

router.use(authenticate);

router.delete(
  "/:id",
  validate({ params: z.object({ id: z.string().uuid() }) }),
  controller.remove
);

export default router;
