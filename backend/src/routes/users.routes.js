import { z } from "zod";
import { Router } from "express";
import * as controller from "../controllers/users.controller.js";
import { authenticate } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import {
  addressSchema,
  addressUpdateSchema,
  changePasswordSchema,
  updateProfileSchema,
} from "../validators/schemas.js";

const router = Router();
const idParam = z.object({ id: z.string().uuid() });

router.use(authenticate);

router.patch("/me", validate({ body: updateProfileSchema }), controller.updateMe);
router.patch(
  "/me/password",
  validate({ body: changePasswordSchema }),
  controller.changePassword
);

router.get("/me/addresses", controller.listAddresses);
router.post(
  "/me/addresses",
  validate({ body: addressSchema }),
  controller.createAddress
);
router.patch(
  "/me/addresses/:id",
  validate({ params: idParam, body: addressUpdateSchema }),
  controller.updateAddress
);
router.delete(
  "/me/addresses/:id",
  validate({ params: idParam }),
  controller.deleteAddress
);

export default router;
