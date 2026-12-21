import express from "express";
import {
  createInquiry,
  listInquiries,
  updateInquiryStatus,
  deleteInquiry,
} from "../controllers/contactController.js";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

const adminOnly = [protect, authorizeRoles("admin", "Super Admin")];

router.route("/").get(...adminOnly, listInquiries).post(createInquiry);

router
  .route("/:id")
  .patch(...adminOnly, updateInquiryStatus)
  .put(...adminOnly, updateInquiryStatus)
  .delete(...adminOnly, deleteInquiry);

export default router;
