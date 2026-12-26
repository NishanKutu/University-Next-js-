import jwt from "jsonwebtoken";
import User, { normalizePortalRole } from "../models/User.js";
import PendingSignup from "../models/PendingSignup.js";
import AuditLog from "../models/AuditLog.js";
import { getJwtSecret } from "../middleware/authMiddleware.js";
import { getAcademicSections } from "../utils/academicCatalog.js";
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
    let cleanSection = String(section || "").trim();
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
      if (!cleanSection) {
        return res.status(400).json({
          success: false,
          message: "Please select your Section.",
        });
      }

      const availableSections = await getAcademicSections();
      const matchedSection = availableSections.find(
        (item) =>
          String(item || "").trim().toLowerCase() === cleanSection.toLowerCase(),
      );
      if (!matchedSection) {
        return res.status(400).json({
          success: false,
          message: "Please select a valid Section from the list.",
        });
      }
      cleanSection = String(matchedSection).trim();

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

    const duplicateRequest = await PendingSignup.findOne({
      email: normalizedEmail,
      status: "pending",
    });
    if (duplicateRequest) {
      return res.status(409).json({
        success: false,
        message:
          "A signup request for this email is already waiting for admin approval.",
      });
    }

    const request = await PendingSignup.create({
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
      status: "pending",
    });

    await AuditLog.create({
      actorEmail: request.email,
      action: "SIGNUP_REQUESTED",
      resourceType: "PendingSignup",
      resourceId: String(request._id),
      summary: `New ${requestedRole} signup request from ${request.name} • ${cleanDept}${cleanRollNo ? ` • ${cleanRollNo}` : ""} (waiting for admin approval)`,
    });

    res.status(201).json({
      success: true,
      pending: true,
      message:
        "Signup request sent. Your account will be created after an admin verifies it.",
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

function formatPendingSignup(reqDoc) {
  return {
    id: reqDoc._id,
    _id: reqDoc._id,
    name: reqDoc.name,
    email: reqDoc.email,
    role: reqDoc.role,
    department: reqDoc.department || "",
    programme: reqDoc.programme || "",
    semester: reqDoc.semester || "Semester 1",
    section: reqDoc.section || "",
    subRole: reqDoc.subRole || "",
    registrationCode: reqDoc.registrationCode || "",
    status: reqDoc.status,
    createdAt: reqDoc.createdAt,
  };
}

// GET /api/auth/pending-signups -> Admin list of signup requests awaiting approval
export async function listPendingSignups(req, res, next) {
  try {
    const requests = await PendingSignup.find({})
      .sort({ createdAt: -1 })
      .lean();
    res.json({
      success: true,
      data: requests.map(formatPendingSignup),
    });
  } catch (error) {
    next(error);
  }
}

// PATCH /api/auth/pending-signups/:id -> Admin approves or rejects a signup request
// Approval is the ONLY way a self-registered account gets created.
export async function reviewPendingSignup(req, res, next) {
  try {
    const action = String(req.body?.action || "").trim().toLowerCase();
    if (action !== "approve" && action !== "reject") {
      return res.status(400).json({
        success: false,
        message: 'Action must be "approve" or "reject".',
      });
    }

    const request = await PendingSignup.findById(req.params.id).select(
      "+password",
    );
    if (!request) {
      return res
        .status(404)
        .json({ success: false, message: "Signup request not found" });
    }

    if (request.status !== "pending") {
      return res.status(409).json({
        success: false,
        message: `This signup request is already ${request.status}.`,
      });
    }

    if (action === "reject") {
      request.status = "rejected";
      request.reviewedBy = req.user?.email || "admin";
      request.reviewedAt = new Date();
      await request.save();

      await AuditLog.create({
        actorEmail: req.user?.email || "admin",
        action: "REJECT_SIGNUP",
        resourceType: "PendingSignup",
        resourceId: String(request._id),
        summary: `Rejected ${request.role} signup request from ${request.name} (${request.email})`,
      });

      return res.json({
        success: true,
        data: formatPendingSignup(request),
        message: "Signup request rejected.",
      });
    }

    // Approve: create the real account now.
    const exists = await User.findOne({ email: request.email });
    if (exists) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    if (request.role === "student" && request.registrationCode) {
      const duplicateRoll = await User.findOne({
        role: "student",
        registrationCode: {
          $regex: new RegExp(`^${escapeRegex(request.registrationCode)}$`, "i"),
        },
      });
      if (duplicateRoll) {
        return res.status(409).json({
          success: false,
          message: `Student Roll No "${request.registrationCode}" is already registered.`,
        });
      }
    }

    const created = await User.create({
      name: request.name,
      email: request.email,
      password: request.password,
      role: request.role,
      department: request.department,
      programme: request.role === "student" ? request.programme : "",
      semester: request.role === "student" ? request.semester : "",
      section: request.role === "student" ? request.section : "",
      subRole: request.subRole,
      registrationCode: request.registrationCode,
    });

    request.status = "approved";
    request.reviewedBy = req.user?.email || "admin";
    request.reviewedAt = new Date();
    await request.save();

    await AuditLog.create({
      actorEmail: req.user?.email || "admin",
      action: "APPROVE_SIGNUP",
      resourceType: "User",
      resourceId: String(created._id),
      summary: `Approved ${request.role} signup for ${created.name} (${created.email})`,
    });

    res.status(201).json({
      success: true,
      data: formatUserPayload(created),
      message: `Account created for ${created.name}.`,
    });
  } catch (error) {
    next(error);
  }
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
