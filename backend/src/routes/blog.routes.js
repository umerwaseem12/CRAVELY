import { Router } from "express";
import { z } from "zod";
import * as controller from "../controllers/blog.controller.js";
import { validate } from "../middleware/validate.js";
import { paginationQuery } from "../validators/schemas.js";

const router = Router();
const slugParam = z.object({ slug: z.string().trim().min(1).max(160) });

router.get("/", validate({ query: paginationQuery }), controller.list);
router.get("/:slug", validate({ params: slugParam }), controller.getBySlug);

export default router;
