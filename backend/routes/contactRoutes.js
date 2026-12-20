import express from "express";
import {
  createInquiry,
  listInquiries,
  updateInquiryStatus,
  deleteInquiry,
} from "../controllers/contactController.js";
import { protectAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

router.route("/").get(protectAdmin, listInquiries).post(createInquiry);

router
  .route("/:id")
  .patch(protectAdmin, updateInquiryStatus)
  .put(protectAdmin, updateInquiryStatus)
  .delete(protectAdmin, deleteInquiry);

export default router;
