import express from "express";
import {
  listMediaAssets,
  deleteMediaAsset,
} from "../controllers/mediaController.js";
import { protectAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", protectAdmin, listMediaAssets);
router.delete("/:id", protectAdmin, deleteMediaAsset);

export default router;
