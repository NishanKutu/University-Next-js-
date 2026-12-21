import express from "express";
import {
  getAllPages,
  getSeoSitemapFeed,
  getPageBySlug,
  upsertPageBySlug,
} from "../controllers/pageController.js";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", getAllPages);
router.get("/seo/sitemap", getSeoSitemapFeed);
router.get("/:slug", getPageBySlug);
router.put(
  "/:slug",
  protect,
  authorizeRoles("admin", "Super Admin"),
  upsertPageBySlug,
);

export default router;
