import { Router } from "express";
import authRoutes from "./auth.routes.js";
import userRoutes from "./users.routes.js";
import restaurantRoutes from "./restaurants.routes.js";
import menuRoutes from "./menu.routes.js";
import cartRoutes from "./cart.routes.js";
import orderRoutes from "./orders.routes.js";
import favoriteRoutes from "./favorites.routes.js";
import reviewRoutes from "./reviews.routes.js";
import ownerRoutes from "./owner.routes.js";
import adminRoutes from "./admin.routes.js";
import chatRoutes from "./chat.routes.js";
import contactRoutes from "./contact.routes.js";
import blogRoutes from "./blog.routes.js";

const router = Router();

router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/restaurants", restaurantRoutes);
router.use("/menu-items", menuRoutes);
router.use("/cart", cartRoutes);
router.use("/orders", orderRoutes);
router.use("/favorites", favoriteRoutes);
router.use("/reviews", reviewRoutes);
router.use("/owner", ownerRoutes);
router.use("/admin", adminRoutes);
router.use("/chat", chatRoutes);
router.use("/contact", contactRoutes);
router.use("/blog", blogRoutes);

export default router;
