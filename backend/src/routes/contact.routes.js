import { Router } from "express";
import * as controller from "../controllers/contact.controller.js";
import { validate } from "../middleware/validate.js";
import { contactLimiter } from "../middleware/rateLimit.js";
import { contactMessageSchema } from "../validators/schemas.js";

const router = Router();

router.post("/", contactLimiter, validate({ body: contactMessageSchema }), controller.create);

export default router;
