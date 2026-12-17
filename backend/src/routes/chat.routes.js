import { Router } from "express";
import { z } from "zod";
import * as controller from "../controllers/chat.controller.js";
import { validate } from "../middleware/validate.js";
import { chatLimiter } from "../middleware/rateLimit.js";

const router = Router();

router.post(
  "/",
  chatLimiter,
  validate({
    body: z.object({
      message: z.string().min(1).max(500),
      context: z.any().optional(),
      history: z
        .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(500) }))
        .max(50)
        .optional(),
    }),
  }),
  controller.reply
);

export default router;