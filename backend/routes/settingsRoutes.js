import express from "express";
import {
  getSiteSettings,
  updateSiteSettings,
} from "../controllers/settingsController.js";
import { protectAdmin, requireRole } from "../middleware/authMiddleware.js";

const router = express.Router();

router
  .route("/")
  .get(getSiteSettings)
  .put(protectAdmin, requireRole("Super Admin"), updateSiteSettings);

export default router;
