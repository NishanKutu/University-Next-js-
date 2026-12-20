import jwt from "jsonwebtoken";
import User, { normalizePortalRole } from "../models/User.js";

function extractToken(req) {
  const authHeader = req.headers.authorization || "";
  if (authHeader.startsWith("Bearer ")) {
    return authHeader.split(" ")[1];
  }
  const cookieHeader = req.headers.cookie || "";
  const match = cookieHeader.match(/(?:^|;\s*)institutional_token=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : null;
}

export async function protectRoute(req, res, next) {
  try {
    const token = extractToken(req);
    if (!token) {
      return res
        .status(401)
        .json({ success: false, message: "Not authorized: missing token" });
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "institutional_cms_dev_secret",
    );
    const user = await User.findById(decoded.id || decoded._id);

    if (!user || !user.active) {
      return res
        .status(401)
        .json({ success: false, message: "Account inactive or not found" });
    }

    req.user = user;
    req.portalRole = normalizePortalRole(user.role);
    next();
  } catch {
    return res
      .status(401)
      .json({ success: false, message: "Invalid or expired token" });
  }
}

// Alias used by student/faculty portal routes
export const protect = protectRoute;

export async function protectAdmin(req, res, next) {
  // Allow seamless local CMS editing until ENFORCE_ADMIN_AUTH=true is enabled
  if (process.env.ENFORCE_ADMIN_AUTH !== "true") {
    return next();
  }
  return protectRoute(req, res, () => {
    if (req.portalRole !== "admin") {
      return res
        .status(403)
        .json({ success: false, message: "Administrator access required" });
    }
    next();
  });
}

export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (process.env.ENFORCE_ADMIN_AUTH !== "true") {
      return next();
    }
    if (!req.user) {
      return res
        .status(403)
        .json({ success: false, message: "Insufficient role permissions" });
    }
    const normalizedAllowed = allowedRoles.map((r) => normalizePortalRole(r));
    if (
      !allowedRoles.includes(req.user.role) &&
      !normalizedAllowed.includes(req.portalRole)
    ) {
      return res
        .status(403)
        .json({ success: false, message: "Insufficient role permissions" });
    }
    next();
  };
}

// Always enforces role permissions on protected student/faculty/admin endpoints
export function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res
        .status(401)
        .json({ success: false, message: "Not authorized" });
    }

    const rawRole = String(req.user.role || "").trim();
    const portalRole = req.portalRole || normalizePortalRole(rawRole);
    const normalizedAllowed = allowedRoles.map((r) => normalizePortalRole(r));

    if (
      !allowedRoles.includes(rawRole) &&
      !normalizedAllowed.includes(portalRole)
    ) {
      return res
        .status(403)
        .json({ success: false, message: "Insufficient role permissions" });
    }

    next();
  };
}
