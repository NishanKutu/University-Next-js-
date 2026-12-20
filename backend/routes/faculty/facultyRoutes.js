import express from "express";
import { protect, authorizeRoles } from "../../middleware/authMiddleware.js";
import {
  getFacultyOverview,
  createFacultyAssignment,
  updateFacultyAssignment,
  deleteFacultyAssignment,
  gradeStudentSubmission,
  createFacultyAnnouncement,
  updateFacultyAnnouncement,
  deleteFacultyAnnouncement,
  upsertAcademicRecord,
} from "../../controllers/faculty/facultyPortalController.js";

const router = express.Router();

router.use(protect, authorizeRoles("faculty", "admin", "Super Admin"));

router.get("/overview", getFacultyOverview);

router.post("/assignments", createFacultyAssignment);
router.patch("/assignments/:id", updateFacultyAssignment);
router.delete("/assignments/:id", deleteFacultyAssignment);
router.patch("/submissions/:id/grade", gradeStudentSubmission);

router.post("/announcements", createFacultyAnnouncement);
router.patch("/announcements/:id", updateFacultyAnnouncement);
router.delete("/announcements/:id", deleteFacultyAnnouncement);

router.post("/academics", upsertAcademicRecord);

export default router;
