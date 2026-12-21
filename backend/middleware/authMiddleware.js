import jwt from "jsonwebtoken";
import User, { normalizePortalRole } from "../models/User.js";

const DEV_FALLBACK_JWT_SECRET = "institutional_cms_dev_secret";
let warnedMissingJwtSecret = false;

export function getJwtSecret() {
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.trim()) {
    return process.env.JWT_SECRET.trim();
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "FATAL: JWT_SECRET environment variable must be set in production.",
    );
  }
  if (!warnedMissingJwtSecret) {
    warnedMissingJwtSecret = true;
    console.warn(
      "[security] JWT_SECRET is not set in backend/.env. Using temporary development secret. Please set a strong JWT_SECRET in backend/.env.",
    );
  }
  return DEV_FALLBACK_JWT_SECRET;
}

function extractToken(req) {
  const cookieHeader = req.headers.cookie || "";
  const match = cookieHeader.match(/(?:^|;\s*)institutional_token=([^;]+)/);
  if (match) {
    return decodeURIComponent(match[1]);
  }
  const authHeader = req.headers.authorization || "";
  if (authHeader.startsWith("Bearer ")) {
    return authHeader.split(" ")[1];
  }
  return null;
}

export async function protectRoute(req, res, next) {
  try {
    const token = extractToken(req);
    if (!token) {
      return res
        .status(401)
        .json({ success: false, message: "Not authorized: missing token" });
    }

    const decoded = jwt.verify(token, getJwtSecret());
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

    const wantsSuperAdminOnly =
      allowedRoles.some(
        (r) => String(r || "").trim().toLowerCase() === "super admin",
      ) &&
      !allowedRoles.some((r) => String(r || "").trim().toLowerCase() === "admin");
    if (wantsSuperAdminOnly && rawRole !== "Super Admin") {
      return res
        .status(403)
        .json({ success: false, message: "Super Admin access required" });
    }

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
