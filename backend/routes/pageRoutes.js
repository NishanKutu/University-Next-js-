import express from "express";
import {
  getAllPages,
  getPageBySlug,
  upsertPageBySlug,
} from "../controllers/pageController.js";
import { protectAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", getAllPages);
router.get("/:slug", getPageBySlug);
router.put("/:slug", protectAdmin, upsertPageBySlug);

export default router;
