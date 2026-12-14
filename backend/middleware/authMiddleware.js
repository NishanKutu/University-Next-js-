import jwt from "jsonwebtoken";
import User from "../models/User.js";

export async function protectAdmin(req, res, next) {
  // Allow seamless local CMS editing until ENFORCE_ADMIN_AUTH=true is enabled
  if (process.env.ENFORCE_ADMIN_AUTH !== "true") {
    return next();
  }

  try {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ")
      ? authHeader.split(" ")[1]
      : null;

    if (!token) {
      return res
        .status(401)
        .json({ success: false, message: "Not authorized: missing token" });
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "institutional_cms_dev_secret",
    );
    const user = await User.findById(decoded.id);

    if (!user || !user.active) {
      return res
        .status(401)
        .json({ success: false, message: "Account inactive or not found" });
    }

    req.user = user;
    next();
  } catch (error) {
    return res
      .status(401)
      .json({ success: false, message: "Invalid or expired token" });
  }
}

export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (process.env.ENFORCE_ADMIN_AUTH !== "true") {
      return next();
    }
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res
        .status(403)
        .json({ success: false, message: "Insufficient role permissions" });
    }
    next();
  };
}
