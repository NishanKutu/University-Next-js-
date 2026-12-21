import express from "express";
import {
  submitApplication,
  trackApplication,
  listApplications,
  updateApplication,
  deleteApplication,
} from "../controllers/applicationController.js";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/track/:ref", trackApplication);

const adminOnly = [protect, authorizeRoles("admin", "Super Admin")];

router.route("/").get(...adminOnly, listApplications).post(submitApplication);

router
  .route("/:id")
  .patch(...adminOnly, updateApplication)
  .delete(...adminOnly, deleteApplication);

export default router;
