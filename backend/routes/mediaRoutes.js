import express from "express";
import {
  listMediaAssets,
  deleteMediaAsset,
} from "../controllers/mediaController.js";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect, authorizeRoles("admin", "Super Admin"));

router.get("/", listMediaAssets);
router.delete("/:id", deleteMediaAsset);

export default router;
