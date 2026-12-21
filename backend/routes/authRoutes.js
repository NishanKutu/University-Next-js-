import express from "express";
import {
  registerUser,
  loginUser,
  logoutUser,
  getCurrentUser,
  listUsers,
  createUser,
  updateUser,
  deleteUser,
} from "../controllers/authController.js";
import {
  protectRoute,
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/logout", logoutUser);
router.get("/me", protectRoute, getCurrentUser);

const adminOnly = [protect, authorizeRoles("admin", "Super Admin")];

router
  .route("/users")
  .get(...adminOnly, listUsers)
  .post(...adminOnly, createUser);

router
  .route("/users/:id")
  .patch(...adminOnly, updateUser)
  .delete(...adminOnly, deleteUser);

export default router;
