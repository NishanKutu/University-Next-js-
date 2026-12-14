import express from "express";
import {
  submitApplication,
  trackApplication,
  listApplications,
  updateApplication,
  deleteApplication,
} from "../controllers/applicationController.js";
import { protectAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/track/:ref", trackApplication);

router.route("/").get(protectAdmin, listApplications).post(submitApplication);

router
  .route("/:id")
  .patch(protectAdmin, updateApplication)
  .delete(protectAdmin, deleteApplication);

export default router;
