import jwt from "jsonwebtoken";
import User from "../models/User.js";

function generateToken(userId) {
  return jwt.sign(
    { id: userId },
    process.env.JWT_SECRET || "institutional_cms_dev_secret",
    { expiresIn: "7d" },
  );
}

// POST /api/auth/login
export async function loginAdmin(req, res, next) {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res
        .status(400)
        .json({ success: false, message: "Email and password are required" });
    }

    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    }).select("+password");

    if (!user || !(await user.matchPassword(password))) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid email or password" });
    }

    if (!user.active) {
      return res
        .status(403)
        .json({ success: false, message: "This admin account is suspended" });
    }

    user.lastLoginAt = new Date();
    await user.save();

    const token = generateToken(user._id);

    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
}

// GET /api/auth/users
export async function listUsers(req, res, next) {
  try {
    const users = await User.find({}).sort({ createdAt: -1 });
    res.json({ success: true, data: users });
  } catch (error) {
    next(error);
  }
}

// POST /api/auth/users
export async function createUser(req, res, next) {
  try {
    const { name, email, password, role } = req.body || {};
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email, and password are required",
      });
    }

    const exists = await User.findOne({ email: email.toLowerCase().trim() });
    if (exists) {
      return res.status(409).json({
        success: false,
        message: "User with this email already exists",
      });
    }

    const created = await User.create({
      name,
      email,
      password,
      role: role || "Content Manager",
    });

    res.status(201).json({
      success: true,
      data: {
        _id: created._id,
        name: created.name,
        email: created.email,
        role: created.role,
        active: created.active,
      },
    });
  } catch (error) {
    next(error);
  }
}

// PATCH /api/auth/users/:id
export async function updateUser(req, res, next) {
  try {
    const { name, role, active, password } = req.body || {};
    const user = await User.findById(req.params.id).select("+password");

    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    if (name) user.name = name;
    if (role) user.role = role;
    if (typeof active === "boolean") user.active = active;
    if (password && password.length >= 6) user.password = password;

    await user.save();

    res.json({
      success: true,
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        active: user.active,
      },
    });
  } catch (error) {
    next(error);
  }
}

// DELETE /api/auth/users/:id
export async function deleteUser(req, res, next) {
  try {
    const deleted = await User.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }
    res.json({ success: true, message: "Admin account removed" });
  } catch (error) {
    next(error);
  }
}
