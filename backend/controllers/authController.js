import jwt from "jsonwebtoken";
import User, { normalizePortalRole } from "../models/User.js";
import AuditLog from "../models/AuditLog.js";
import { getJwtSecret } from "../middleware/authMiddleware.js";
import { escapeRegex } from "../utils/regex.js";

const AUTH_COOKIE_NAME = "institutional_token";
const AUTH_COOKIE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

function getCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  };
}

function setAuthCookie(res, token) {
  res.cookie(AUTH_COOKIE_NAME, token, {
    ...getCookieOptions(),
    maxAge: AUTH_COOKIE_MAX_AGE_MS,
  });
}

function clearAuthCookie(res) {
  res.clearCookie(AUTH_COOKIE_NAME, getCookieOptions());
}

function resolveStoredRole(role) {
  const raw = String(role || "").trim();
  if (raw.toLowerCase() === "super admin" || raw === "superadmin") {
    return "Super Admin";
  }
  return normalizePortalRole(raw);
}

function generateToken(user) {
  const portalRole = normalizePortalRole(user.role);
  return jwt.sign(
    {
      id: user._id,
      role: portalRole,
      rawRole: resolveStoredRole(user.role),
      email: user.email,
    },
    getJwtSecret(),
    { expiresIn: "7d" },
  );
}

function formatUserPayload(user) {
  const storedRole = resolveStoredRole(user.role);
  const portalRole = normalizePortalRole(storedRole);
  return {
    id: user._id,
    _id: user._id,
    name: user.name,
    email: user.email,
    role: portalRole,
    rawRole: storedRole,
    isSuperAdmin: storedRole === "Super Admin",
    department: user.department || "",
    programme: user.programme || "",
    semester: user.semester || "Semester 1",
    section: user.section || "",
    subRole:
      user.subRole ||
      user.programme ||
      (storedRole === "Super Admin" ? "Super Admin" : ""),
    registrationCode: user.registrationCode || "",
    active: user.active,
    lastLoginAt: user.lastLoginAt,
    createdAt: user.createdAt,
  };
}

// POST /api/auth/register -> Public Student & Faculty self-registration
export async function registerUser(req, res, next) {
  try {
    const {
      name,
      email,
      password,
      role,
      department,
      programme,
      semester,
      section,
      subRole,
      registrationCode,
    } = req.body || {};

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Full name, email, and password are required.",
      });
    }

    if (String(password).length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters long.",
      });
    }

    const requestedRole = normalizePortalRole(role || "student");
    if (requestedRole === "admin") {
      return res.status(403).json({
        success: false,
        message:
          "Administrator accounts cannot be self-registered. Only a Super Admin can appoint Administrators.",
      });
    }

    const cleanDept = String(department || "").trim();
    const cleanProgramme = String(programme || "").trim();
    const cleanSemester = String(semester || "Semester 1").trim();
    const cleanSection = String(section || "").trim();
    const cleanRollNo = String(registrationCode || "").trim();

    if (!cleanDept) {
      return res.status(400).json({
        success: false,
        message: "Please select your Department.",
      });
    }

    if (requestedRole === "student") {
      if (!cleanProgramme) {
        return res.status(400).json({
          success: false,
          message: "Please select your enrolled Programme.",
        });
      }
      if (!cleanRollNo) {
        return res.status(400).json({
          success: false,
          message: "Student Roll No is required for student registration.",
        });
      }

      const duplicateRoll = await User.findOne({
        role: "student",
        registrationCode: {
          $regex: new RegExp(`^${escapeRegex(cleanRollNo)}$`, "i"),
        },
      });
      if (duplicateRoll) {
        return res.status(409).json({
          success: false,
          message: `Student Roll No "${cleanRollNo}" is already registered.`,
        });
      }
    }

    const normalizedEmail = String(email).toLowerCase().trim();
    const exists = await User.findOne({ email: normalizedEmail });
    if (exists) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists. Please sign in.",
      });
    }

    const created = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      password,
      role: requestedRole,
      department: cleanDept,
      programme: cleanProgramme,
      semester: cleanSemester,
      section: requestedRole === "student" ? cleanSection : "",
      subRole: String(subRole || cleanProgramme || cleanSemester).trim(),
      registrationCode: cleanRollNo,
      active: true,
      lastLoginAt: new Date(),
    });

    await AuditLog.create({
      actorEmail: created.email,
      action: "REGISTER_ACCOUNT",
      resourceType: "User",
      resourceId: String(created._id),
      summary: `New ${requestedRole} registered (${created.name} • ${cleanDept}${cleanRollNo ? ` • ${cleanRollNo}` : ""})`,
    });

    const token = generateToken(created);
    setAuthCookie(res, token);

    res.status(201).json({
      success: true,
      message: "Account created successfully",
      user: formatUserPayload(created),
    });
  } catch (error) {
    next(error);
  }
}

// POST /api/auth/login
export async function loginUser(req, res, next) {
  try {
    const { email, password, expectedRole } = req.body || {};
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
      return res.status(403).json({
        success: false,
        message: "This account is currently suspended",
      });
    }

    const portalRole = normalizePortalRole(user.role);

    if (expectedRole && normalizePortalRole(expectedRole) !== portalRole) {
      return res.status(403).json({
        success: false,
        message: `This account belongs to the ${portalRole.toUpperCase()} portal. Please switch tabs to sign in.`,
      });
    }

    // Preserve "Super Admin" while normalizing any legacy sub-roles
    user.role = resolveStoredRole(user.role);
    user.lastLoginAt = new Date();
    await user.save();

    const token = generateToken(user);
    setAuthCookie(res, token);

    res.json({
      success: true,
      user: formatUserPayload(user),
    });
  } catch (error) {
    next(error);
  }
}

// POST /api/auth/logout
export async function logoutUser(_req, res) {
  clearAuthCookie(res);
  res.json({
    success: true,
    message: "Signed out successfully",
  });
}

// GET /api/auth/me
export async function getCurrentUser(req, res) {
  if (!req.user) {
    return res
      .status(401)
      .json({ success: false, message: "Not authenticated" });
  }
  res.json({
    success: true,
    user: formatUserPayload(req.user),
  });
}

// GET /api/auth/users
export async function listUsers(req, res, next) {
  try {
    const users = await User.find({}).sort({ createdAt: -1 });
    res.json({
      success: true,
      data: users.map(formatUserPayload),
    });
  } catch (error) {
    next(error);
  }
}

// POST /api/auth/users -> Provision account (Only Super Admin can appoint Admins/Super Admins)
export async function createUser(req, res, next) {
  try {
    const {
      name,
      email,
      password,
      role,
      department,
      programme,
      semester,
      section,
      subRole,
      registrationCode,
    } = req.body || {};

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email, and password are required",
      });
    }

    const targetRole = resolveStoredRole(role || "student");
    const actorIsSuperAdmin =
      resolveStoredRole(req.user?.role) === "Super Admin";

    if (
      (targetRole === "admin" || targetRole === "Super Admin") &&
      !actorIsSuperAdmin
    ) {
      return res.status(403).json({
        success: false,
        message: "Only a Super Admin can appoint Administrator accounts.",
      });
    }

    const cleanRollNo = String(registrationCode || "").trim();
    const cleanDept = String(department || "").trim();
    const cleanProgramme = String(programme || "").trim();
    const cleanSemester = String(semester || "Semester 1").trim();
    const cleanSection = String(section || "").trim();

    if (targetRole === "student" && cleanRollNo) {
      const duplicateRoll = await User.findOne({
        role: "student",
        registrationCode: {
          $regex: new RegExp(`^${escapeRegex(cleanRollNo)}$`, "i"),
        },
      });
      if (duplicateRoll) {
        return res.status(409).json({
          success: false,
          message: `Student Roll No "${cleanRollNo}" is already registered.`,
        });
      }
    }

    const normalizedEmail = String(email).toLowerCase().trim();
    const exists = await User.findOne({ email: normalizedEmail });
    if (exists) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists",
      });
    }

    const created = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      password,
      role: targetRole,
      department: cleanDept,
      programme: targetRole === "student" ? cleanProgramme : "",
      semester: targetRole === "student" ? cleanSemester : "",
      section: targetRole === "student" ? cleanSection : "",
      subRole:
        String(subRole || "").trim() ||
        (targetRole === "student" && cleanProgramme
          ? `${cleanProgramme} • ${cleanSemester}`
          : ""),
      registrationCode: cleanRollNo,
    });

    await AuditLog.create({
      actorEmail: req.user?.email || "superadmin",
      action: "CREATE_ACCOUNT",
      resourceType: "User",
      resourceId: String(created._id),
      summary: `Appointed ${targetRole}: ${created.name} (${created.email})`,
    });

    res.status(201).json({
      success: true,
      data: formatUserPayload(created),
    });
  } catch (error) {
    next(error);
  }
}

// PATCH /api/auth/users/:id
export async function updateUser(req, res, next) {
  try {
    const {
      name,
      role,
      department,
      programme,
      semester,
      section,
      subRole,
      registrationCode,
      active,
      password,
    } = req.body || {};

    const user = await User.findById(req.params.id).select("+password");
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    if (req.user && String(user._id) === String(req.user._id)) {
      return res.status(400).json({
        success: false,
        message: "You cannot delete your own active account.",
      });
    }

    const actorIsSuperAdmin =
      resolveStoredRole(req.user?.role) === "Super Admin";
    const currentTargetRole = resolveStoredRole(user.role);

    if (
      (currentTargetRole === "Super Admin" || currentTargetRole === "admin") &&
      !actorIsSuperAdmin
    ) {
      return res.status(403).json({
        success: false,
        message: "Only a Super Admin can modify Administrator accounts.",
      });
    }

    if (role) {
      const nextStoredRole = resolveStoredRole(role);
      if (
        (nextStoredRole === "admin" || nextStoredRole === "Super Admin") &&
        !actorIsSuperAdmin
      ) {
        return res.status(403).json({
          success: false,
          message: "Only a Super Admin can promote accounts to Administrator.",
        });
      }
      user.role = nextStoredRole;
    }

    const effectiveNextRole = resolveStoredRole(user.role);

    if (typeof registrationCode === "string") {
      const cleanCode = registrationCode.trim();
      if (effectiveNextRole === "student" && cleanCode) {
        const duplicateRoll = await User.findOne({
          _id: { $ne: user._id },
          role: "student",
          registrationCode: {
            $regex: new RegExp(`^${escapeRegex(cleanCode)}$`, "i"),
          },
        });
        if (duplicateRoll) {
          return res.status(409).json({
            success: false,
            message: `Student Roll No "${cleanCode}" is already assigned to ${duplicateRoll.name}.`,
          });
        }
      }
      user.registrationCode = cleanCode;
    }

    if (name && String(name).trim()) user.name = String(name).trim();
    if (typeof department === "string") user.department = department.trim();
    if (typeof programme === "string") user.programme = programme.trim();
    if (typeof semester === "string") user.semester = semester.trim();
    if (typeof section === "string") user.section = section.trim();

    if (typeof subRole === "string") {
      user.subRole = subRole.trim();
    } else if (
      effectiveNextRole === "student" &&
      (typeof programme === "string" || typeof semester === "string") &&
      user.programme
    ) {
      user.subRole = `${user.programme} • ${user.semester || "Semester 1"}`;
    }

    if (typeof active === "boolean") user.active = active;
    if (password && password.length >= 6) user.password = password;

    await user.save();

    await AuditLog.create({
      actorEmail: req.user?.email || "admin",
      action: "UPDATE_ACCOUNT",
      resourceType: "User",
      resourceId: String(user._id),
      summary: `Updated account details for ${user.name} (${user.email})`,
    });

    res.json({
      success: true,
      data: formatUserPayload(user),
    });
  } catch (error) {
    next(error);
  }
}

// DELETE /api/auth/users/:id
export async function deleteUser(req, res, next) {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    if (req.user && String(user._id) === String(req.user._id)) {
      return res.status(400).json({
        success: false,
        message: "You cannot delete your own active account.",
      });
    }

    const actorIsSuperAdmin =
      resolveStoredRole(req.user?.role) === "Super Admin";
    const targetRole = resolveStoredRole(user.role);

    if (
      (targetRole === "Super Admin" || targetRole === "admin") &&
      !actorIsSuperAdmin
    ) {
      return res.status(403).json({
        success: false,
        message: "Only a Super Admin can remove Administrator accounts.",
      });
    }

    await User.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "Account removed" });
  } catch (error) {
    next(error);
  }
}
