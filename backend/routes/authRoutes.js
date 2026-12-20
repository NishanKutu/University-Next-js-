import express from "express";
import {
  registerUser,
  loginUser,
  getCurrentUser,
  listUsers,
  createUser,
  updateUser,
  deleteUser,
} from "../controllers/authController.js";
import {
  protectRoute,
  protectAdmin,
  requireRole,
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/me", protectRoute, getCurrentUser);

router
  .route("/users")
  .get(protectAdmin, requireRole("admin"), listUsers)
  .post(protectAdmin, requireRole("admin"), createUser);

router
  .route("/users/:id")
  .patch(protectAdmin, requireRole("admin"), updateUser)
  .delete(protectAdmin, requireRole("admin"), deleteUser);

export default router;
