import express from "express";
import { protect, authorizeRoles } from "../../middleware/authMiddleware.js";
import {
  getAdminStudentPortalOverview,
  updateClassroomSemester,
  updateStudentPortalCms,
  publishBoardExamResult,
  updateAcademicRecord,
  createAdminAssignment,
  deleteAdminAssignment,
  createAdminAnnouncement,
  deleteAdminAnnouncement,
} from "../../controllers/admin/adminStudentPortalController.js";

const router = express.Router();

router.use(protect, authorizeRoles("admin", "Super Admin"));

router.get("/overview", getAdminStudentPortalOverview);
router.put("/classroom-semester", updateClassroomSemester);
router.put("/cms", updateStudentPortalCms);
router.put("/board-exams/:recordId", publishBoardExamResult);
router.put("/academics/:recordId", updateAcademicRecord);
router.post("/assignments", createAdminAssignment);
router.delete("/assignments/:id", deleteAdminAssignment);
router.post("/announcements", createAdminAnnouncement);
router.delete("/announcements/:id", deleteAdminAnnouncement);

export default router;
