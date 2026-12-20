import express from "express";
import { protect, authorizeRoles } from "../../middleware/authMiddleware.js";
import {
  getStudentOverview,
  submitStudentAssignment,
  unsubmitStudentAssignment,
} from "../../controllers/student/studentPortalController.js";

const router = express.Router();

router.use(protect, authorizeRoles("student"));

router.get("/overview", getStudentOverview);
router.post("/assignments/:id/submit", submitStudentAssignment);
router.delete("/assignments/:id/submit", unsubmitStudentAssignment);

export default router;
