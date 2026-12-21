import express from "express";
import {
  getAdminBoardExams,
  getBoardExamRoster,
  upsertBoardExamResult,
  bulkUpsertBoardExamResults,
} from "../../controllers/admin/boardExamController.js";
import { protect, authorizeRoles } from "../../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect, authorizeRoles("admin", "Super Admin"));

router.get("/", getAdminBoardExams);
router.get("/roster", getBoardExamRoster);
router.patch("/", upsertBoardExamResult);
router.post("/bulk", bulkUpsertBoardExamResults);

export default router;
