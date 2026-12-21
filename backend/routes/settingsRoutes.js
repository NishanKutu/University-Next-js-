import express from "express";
import {
  getSiteSettings,
  updateSiteSettings,
} from "../controllers/settingsController.js";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

router
  .route("/")
  .get(getSiteSettings)
  .put(protect, authorizeRoles("Super Admin"), updateSiteSettings);

export default router;
