import express from "express";
import {
  loginAdmin,
  listUsers,
  createUser,
  updateUser,
  deleteUser,
} from "../controllers/authController.js";
import { protectAdmin, requireRole } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/login", loginAdmin);

router
  .route("/users")
  .get(protectAdmin, requireRole("Super Admin"), listUsers)
  .post(protectAdmin, requireRole("Super Admin"), createUser);

router
  .route("/users/:id")
  .patch(protectAdmin, requireRole("Super Admin"), updateUser)
  .delete(protectAdmin, requireRole("Super Admin"), deleteUser);

export default router;
