import express from "express";
import {
  getAdminBoardExams,
  upsertBoardExamResult,
} from "../../controllers/admin/boardExamController.js";
import { protectAdmin } from "../../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", protectAdmin, getAdminBoardExams);
router.patch("/", protectAdmin, upsertBoardExamResult);

export default router;
