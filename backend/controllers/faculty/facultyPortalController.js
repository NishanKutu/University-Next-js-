import User from "../../models/User.js";
import PageContent from "../../models/PageContent.js";
import Assignment from "../../models/student/Assignment.js";
import Submission from "../../models/student/Submission.js";
import Announcement from "../../models/student/Announcement.js";
import AcademicRecord from "../../models/student/AcademicRecord.js";

const DEFAULT_FACULTY_PORTAL_CMS = {
  portalTitlePrefix: "Faculty Portal —",
  departmentPrefix: "Department of",
  staffIdLabel: "Staff ID:",
  headerSubtitle:
    "Post & edit assignments, grade student PDFs (locking edits), record attendance & marks, and publish department notices.",
  logoutLabel: "Logout",
  kpiLabels: {
    students: "Department Students",
    assignments: "Active Assignments",
    pendingGrading: "Pending Grading",
    announcements: "Department Notices",
  },
  tabs: {
    assignments: "Assignments & Grading",
    academics: "Attendance & Marks",
    announcements: "Announcements",
  },
  assignmentsSection: {
    createHeading: "Post New Assignment",
    editHeading: "Edit Assignment",
    publishButton: "Publish Assignment",
    updateButton: "Update Assignment",
    gradeButton: "Grade & Lock",
    updateGradeButton: "Update Grade",
    emptySubmissionsText: "No student PDF submissions yet.",
  },
  academicsSection: {
    createHeading: "Record / Update Student Attendance & Marks",
    editHeading: "Edit Student Attendance & Marks",
    saveButton: "Save Academic Record",
    updateButton: "Update Academic Record",
    internalHint:
      "Internal evaluation is capped at 50% (25% Theory + 25% Practical if applicable, or 50% Theory only).",
  },
  announcementsSection: {
    createHeading: "Publish Department Announcement",
    editHeading: "Edit Department Announcement",
    publishButton: "Publish Notice",
    updateButton: "Update Notice",
    pinnedLabel: "PINNED",
  },
};

function matchesScope(targetVal = "All", scopedVal = "") {
  const target = String(targetVal || "All")
    .trim()
    .toLowerCase();
  if (!target || target === "all" || target === "general") return true;
  const current = String(scopedVal || "")
    .trim()
    .toLowerCase();
  if (!current) return true;
  return current.includes(target) || target.includes(current);
}

// Reuse exact CMS catalog extraction from studentPortalController.js
async function getCmsCatalog() {
  const coursesPage = await PageContent.findOne({ slug: "courses" });
  const rawData = coursesPage?.data || {};

  const rawList = Array.isArray(rawData.courses)
    ? rawData.courses
    : Array.isArray(rawData.programmes)
      ? rawData.programmes
      : [];

  const publishedCourses = rawList.filter((c) => c && c.enabled !== false);

  const departments = Array.from(
    new Set(
      publishedCourses
        .map((c) =>
          String(c?.department || c?.school || c?.faculty || "").trim(),
        )
        .filter(Boolean),
    ),
  );

  return { rawCourses: publishedCourses, departments };
}

function normalizeModuleEntry(m) {
  if (typeof m === "string") {
    return { title: m.trim(), credits: null };
  }
  const title = String(m?.title || m?.name || "").trim();
  const parsedCredits = Number(m?.credits);
  const credits =
    Number.isFinite(parsedCredits) && parsedCredits > 0 ? parsedCredits : null;
  return { title, credits };
}

function extractProgrammeModules(course) {
  if (!course || typeof course !== "object") return [];

  const groups = Array.isArray(course.semesters)
    ? course.semesters
    : Array.isArray(course.curriculum)
      ? course.curriculum
      : Array.isArray(course.years)
        ? course.years
        : [];

  if (groups.length > 0) {
    return groups.map((grp, idx) => {
      const groupTitle =
        grp.year ||
        grp.yearLabel ||
        grp.semesterLabel ||
        grp.title ||
        grp.name ||
        `Year ${idx + 1}`;

      // New Year -> Terms -> Modules structure
      if (Array.isArray(grp.terms) && grp.terms.length > 0) {
        const terms = grp.terms.map((term, tIdx) => {
          const modules = Array.isArray(term?.modules)
            ? term.modules.map(normalizeModuleEntry).filter((m) => m.title)
            : [];
          return {
            semester: term?.semester || `Term ${tIdx + 1}`,
            modules,
            totalCredits: modules.reduce((sum, m) => sum + (m.credits || 0), 0),
          };
        });

        const modules = terms.flatMap((t) => t.modules);
        return {
          groupTitle,
          terms,
          modules,
          items: modules.map((m) => m.title),
          totalCredits: terms.reduce((sum, t) => sum + t.totalCredits, 0),
        };
      }

      // Legacy flat modules array
      const modules = Array.isArray(grp.modules)
        ? grp.modules.map(normalizeModuleEntry).filter((m) => m.title)
        : [];

      return {
        groupTitle,
        terms: [],
        modules,
        items: modules.map((m) => m.title),
        totalCredits: modules.reduce((sum, m) => sum + (m.credits || 0), 0),
      };
    });
  }

  if (Array.isArray(course.modules) && course.modules.length > 0) {
    const modules = course.modules
      .map(normalizeModuleEntry)
      .filter((m) => m.title);
    return [
      {
        groupTitle: "Core Modules",
        terms: [],
        modules,
        items: modules.map((m) => m.title),
        totalCredits: modules.reduce((sum, m) => sum + (m.credits || 0), 0),
      },
    ];
  }

  return [];
}

function isAdminUser(user) {
  const role = String(user?.role || "")
    .trim()
    .toLowerCase();
  return role === "super admin" || role === "admin";
}

function calculateInternalSplit({
  hasPractical = false,
  internalMarks = 0,
  practicalMarks = 0,
}) {
  const rawInternal = Math.max(0, Math.min(100, Number(internalMarks) || 0));
  const rawPractical = hasPractical
    ? Math.max(0, Math.min(100, Number(practicalMarks) || 0))
    : 0;

  const internalScaled = hasPractical
    ? Number(((rawInternal / 100) * 25).toFixed(2))
    : Number(((rawInternal / 100) * 50).toFixed(2));

  const practicalScaled = hasPractical
    ? Number(((rawPractical / 100) * 25).toFixed(2))
    : 0;

  const totalInternalMarks = Number(
    Math.min(50, internalScaled + practicalScaled).toFixed(2),
  );

  return {
    internalMarks: rawInternal,
    practicalMarks: rawPractical,
    internalScaled,
    practicalScaled,
    totalInternalMarks,
  };
}

function calculateGradeFromPercentage(pct) {
  if (pct >= 90) return { letterGrade: "A+", gradePoint: 4.0 };
  if (pct >= 85) return { letterGrade: "A", gradePoint: 3.7 };
  if (pct >= 80) return { letterGrade: "A-", gradePoint: 3.5 };
  if (pct >= 75) return { letterGrade: "B+", gradePoint: 3.3 };
  if (pct >= 70) return { letterGrade: "B", gradePoint: 3.0 };
  if (pct >= 65) return { letterGrade: "B-", gradePoint: 2.7 };
  if (pct >= 60) return { letterGrade: "C+", gradePoint: 2.3 };
  if (pct >= 55) return { letterGrade: "C", gradePoint: 2.0 };
  if (pct >= 50) return { letterGrade: "C-", gradePoint: 1.7 };
  if (pct >= 45) return { letterGrade: "D+", gradePoint: 1.3 };
  if (pct >= 40) return { letterGrade: "D", gradePoint: 1.0 };
  return { letterGrade: "F", gradePoint: 0.0 };
}

// GET /api/faculty/overview
export async function getFacultyOverview(req, res, next) {
  try {
    const user = req.user;
    const { rawCourses, departments } = await getCmsCatalog();
    const admin = isAdminUser(user);

    // Atomically seed Faculty Portal CMS doc if not created yet
    const portalCmsDoc = await PageContent.findOneAndUpdate(
      { slug: "faculty-portal" },
      {
        $setOnInsert: {
          slug: "faculty-portal",
          title: "Faculty Portal",
          data: DEFAULT_FACULTY_PORTAL_CMS,
          updatedBy: "system",
        },
      },
      { upsert: true, new: true },
    );
    const portalCms = portalCmsDoc?.data || DEFAULT_FACULTY_PORTAL_CMS;

    const department =
      user.department?.trim() || departments[0] || "Engineering";

    // Filter CMS courses for this faculty's department (Admins see all)
    const departmentCourses = admin
      ? rawCourses
      : rawCourses.filter((c) =>
          matchesScope(c?.department || c?.school || c?.faculty, department),
        );
    const visibleCourses =
      departmentCourses.length > 0 ? departmentCourses : rawCourses;

    // Students in this department
    const allStudents = await User.find({ role: "student", active: true })
      .select(
        "name email department programme semester registrationCode createdAt",
      )
      .sort({ semester: 1, name: 1 });

    const scopedStudents = admin
      ? allStudents
      : allStudents.filter(
          (s) => !s.department || matchesScope(s.department, department),
        );

    // Assignments scoped to department
    const allAssignments = await Assignment.find({}).sort({ createdAt: -1 });
    const scopedAssignments = admin
      ? allAssignments
      : allAssignments.filter((a) => matchesScope(a.faculty, department));

    const assignmentIds = scopedAssignments.map((a) => a._id);
    const submissions = await Submission.find({
      assignmentId: { $in: assignmentIds },
    }).sort({ updatedAt: -1 });

    const subByAssignment = new Map();
    for (const sub of submissions) {
      const key = String(sub.assignmentId);
      if (!subByAssignment.has(key)) subByAssignment.set(key, []);
      subByAssignment.get(key).push(sub);
    }

    const assignmentsWithSubmissions = scopedAssignments.map((a) => {
      const list = subByAssignment.get(String(a._id)) || [];
      return {
        ...a.toObject(),
        submissions: list,
        submissionCount: list.length,
        gradedCount: list.filter((s) => s.status === "Graded").length,
      };
    });

    // Announcements scoped to department
    const allAnnouncements = await Announcement.find({}).sort({
      pinned: -1,
      createdAt: -1,
    });
    const scopedAnnouncements = admin
      ? allAnnouncements
      : allAnnouncements.filter((ann) =>
          matchesScope(ann.targetFaculty, department),
        );

    // Academic records for students in scope
    const studentIds = scopedStudents.map((s) => s._id);
    const academicRecords = await AcademicRecord.find({
      studentId: { $in: studentIds },
    }).sort({ semester: 1, courseCode: 1 });

    const pendingGradingCount = submissions.filter(
      (s) => s.status !== "Graded",
    ).length;

    res.json({
      success: true,
      portalCms,
      profile: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        department,
        faculty: department,
        subRole: user.subRole || "Faculty Member",
        registrationCode: user.registrationCode || "",
      },
      stats: {
        studentCount: scopedStudents.length,
        assignmentCount: scopedAssignments.length,
        pendingGradingCount,
        announcementCount: scopedAnnouncements.length,
      },
      availableDepartments: departments,
      departmentCourses: visibleCourses.map((c) => ({
        ...c,
        extractedCurriculum: extractProgrammeModules(c),
      })),
      students: scopedStudents,
      assignments: assignmentsWithSubmissions,
      announcements: scopedAnnouncements,
      academicRecords,
    });
  } catch (error) {
    next(error);
  }
}

// POST /api/faculty/assignments
export async function createFacultyAssignment(req, res, next) {
  try {
    const {
      title,
      description,
      courseCode,
      courseTitle,
      faculty,
      semester,
      dueDate,
      maxMarks,
      attachmentUrl,
    } = req.body || {};

    if (!title || !courseCode || !courseTitle || !semester || !dueDate) {
      return res.status(400).json({
        success: false,
        message:
          "Title, course code, course title, semester, and due date are required.",
      });
    }

    const assignedFaculty = isAdminUser(req.user)
      ? String(faculty || req.user.department || "General").trim()
      : String(req.user.department || faculty || "General").trim();

    const assignment = await Assignment.create({
      title: String(title).trim(),
      description: String(description || "").trim(),
      courseCode: String(courseCode).trim().toUpperCase(),
      courseTitle: String(courseTitle).trim(),
      faculty: assignedFaculty,
      semester: String(semester).trim(),
      dueDate: new Date(dueDate),
      maxMarks: Number(maxMarks) || 100,
      attachmentUrl: String(attachmentUrl || "").trim(),
      createdByEmail: req.user.email,
      createdByName: req.user.name,
    });

    res.status(201).json({
      success: true,
      message: "Assignment created and published to students.",
      data: assignment,
    });
  } catch (error) {
    next(error);
  }
}

// PATCH /api/faculty/assignments/:id
export async function updateFacultyAssignment(req, res, next) {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) {
      return res
        .status(404)
        .json({ success: false, message: "Assignment not found." });
    }

    if (
      !isAdminUser(req.user) &&
      !matchesScope(assignment.faculty, req.user.department)
    ) {
      return res.status(403).json({
        success: false,
        message: "You can only edit assignments in your own department.",
      });
    }

    const {
      title,
      description,
      courseCode,
      courseTitle,
      semester,
      dueDate,
      maxMarks,
      attachmentUrl,
    } = req.body || {};

    if (title !== undefined) assignment.title = String(title).trim();
    if (description !== undefined)
      assignment.description = String(description).trim();
    if (courseCode !== undefined)
      assignment.courseCode = String(courseCode).trim().toUpperCase();
    if (courseTitle !== undefined)
      assignment.courseTitle = String(courseTitle).trim();
    if (semester !== undefined) assignment.semester = String(semester).trim();
    if (dueDate) assignment.dueDate = new Date(dueDate);
    if (maxMarks !== undefined)
      assignment.maxMarks = Math.max(1, Number(maxMarks) || 100);
    if (attachmentUrl !== undefined)
      assignment.attachmentUrl = String(attachmentUrl).trim();

    await assignment.save();

    res.json({
      success: true,
      message: "Assignment updated successfully.",
      data: assignment,
    });
  } catch (error) {
    next(error);
  }
}

// DELETE /api/faculty/assignments/:id
export async function deleteFacultyAssignment(req, res, next) {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) {
      return res
        .status(404)
        .json({ success: false, message: "Assignment not found." });
    }

    if (
      !isAdminUser(req.user) &&
      !matchesScope(assignment.faculty, req.user.department)
    ) {
      return res.status(403).json({
        success: false,
        message: "You can only delete assignments in your own department.",
      });
    }

    await Submission.deleteMany({ assignmentId: assignment._id });
    await Assignment.deleteOne({ _id: assignment._id });

    res.json({
      success: true,
      message: "Assignment and associated submissions deleted.",
    });
  } catch (error) {
    next(error);
  }
}

// PATCH /api/faculty/submissions/:id/grade -> Locks student from unsubmitting/resubmitting
export async function gradeStudentSubmission(req, res, next) {
  try {
    const { marksAwarded, feedback } = req.body || {};
    const numericMarks = Number(marksAwarded);

    if (Number.isNaN(numericMarks) || numericMarks < 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid non-negative marks value.",
      });
    }

    const submission = await Submission.findById(req.params.id);
    if (!submission) {
      return res
        .status(404)
        .json({ success: false, message: "Submission not found." });
    }

    const assignment = await Assignment.findById(submission.assignmentId);
    if (assignment && numericMarks > assignment.maxMarks) {
      return res.status(400).json({
        success: false,
        message: `Marks cannot exceed the assignment maximum of ${assignment.maxMarks}.`,
      });
    }

    submission.marksAwarded = numericMarks;
    submission.feedback = String(feedback || "").trim();
    submission.status = "Graded";
    await submission.save();

    res.json({
      success: true,
      message: "Submission graded and locked from student edits.",
      data: submission,
    });
  } catch (error) {
    next(error);
  }
}

// POST /api/faculty/announcements
export async function createFacultyAnnouncement(req, res, next) {
  try {
    const {
      title,
      summary,
      category,
      targetFaculty,
      targetSemester,
      deadlineDate,
      ctaLabel,
      ctaLink,
      pinned,
    } = req.body || {};

    if (!title || !summary) {
      return res.status(400).json({
        success: false,
        message: "Announcement title and summary are required.",
      });
    }

    const resolvedFaculty = isAdminUser(req.user)
      ? String(targetFaculty || "All").trim()
      : String(targetFaculty || req.user.department || "All").trim();

    const announcement = await Announcement.create({
      title: String(title).trim(),
      summary: String(summary).trim(),
      category: category || "Academic Notice",
      targetFaculty: resolvedFaculty,
      targetSemester: String(targetSemester || "All").trim(),
      deadlineDate: deadlineDate ? new Date(deadlineDate) : null,
      ctaLabel: String(ctaLabel || "").trim(),
      ctaLink: String(ctaLink || "").trim(),
      pinned: Boolean(pinned),
      postedBy: req.user.name,
    });

    res.status(201).json({
      success: true,
      message: "Announcement published.",
      data: announcement,
    });
  } catch (error) {
    next(error);
  }
}

// PATCH /api/faculty/announcements/:id
export async function updateFacultyAnnouncement(req, res, next) {
  try {
    const announcement = await Announcement.findById(req.params.id);
    if (!announcement) {
      return res
        .status(404)
        .json({ success: false, message: "Announcement not found." });
    }

    const {
      title,
      summary,
      category,
      targetFaculty,
      targetSemester,
      deadlineDate,
      ctaLabel,
      ctaLink,
      pinned,
    } = req.body || {};

    if (title !== undefined) announcement.title = String(title).trim();
    if (summary !== undefined) announcement.summary = String(summary).trim();
    if (category !== undefined) announcement.category = category;
    if (targetFaculty !== undefined)
      announcement.targetFaculty = String(targetFaculty).trim();
    if (targetSemester !== undefined)
      announcement.targetSemester = String(targetSemester).trim();
    if (deadlineDate !== undefined) {
      announcement.deadlineDate = deadlineDate ? new Date(deadlineDate) : null;
    }
    if (ctaLabel !== undefined) announcement.ctaLabel = String(ctaLabel).trim();
    if (ctaLink !== undefined) announcement.ctaLink = String(ctaLink).trim();
    if (pinned !== undefined) announcement.pinned = Boolean(pinned);

    await announcement.save();

    res.json({
      success: true,
      message: "Announcement updated successfully.",
      data: announcement,
    });
  } catch (error) {
    next(error);
  }
}

// DELETE /api/faculty/announcements/:id
export async function deleteFacultyAnnouncement(req, res, next) {
  try {
    const deleted = await Announcement.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res
        .status(404)
        .json({ success: false, message: "Announcement not found." });
    }
    res.json({ success: true, message: "Announcement deleted." });
  } catch (error) {
    next(error);
  }
}

// POST /api/faculty/academics -> Faculty saves Attendance + Internal + Practical (50% capped) ONLY
export async function upsertAcademicRecord(req, res, next) {
  try {
    const {
      studentId,
      semester,
      courseCode,
      courseTitle,
      credits,
      attendedClasses,
      totalClasses,
      hasPractical,
      internalMarks,
      practicalMarks,
    } = req.body || {};

    if (!studentId || !semester || !courseCode || !courseTitle) {
      return res.status(400).json({
        success: false,
        message:
          "Student, semester, course code, and course title are required.",
      });
    }

    const student = await User.findById(studentId);
    if (!student || student.role !== "student") {
      return res
        .status(404)
        .json({ success: false, message: "Student record not found." });
    }

    const safeTotalClasses = Math.max(0, Number(totalClasses) || 0);
    const safeAttendedClasses = Math.max(
      0,
      Math.min(safeTotalClasses, Number(attendedClasses) || 0),
    );

    const split = calculateInternalSplit({
      hasPractical: Boolean(hasPractical),
      internalMarks,
      practicalMarks,
    });

    // Internal grade is out of 50 -> multiply by 2 for 100% scale
    const internalPct = (split.totalInternalMarks / 50) * 100;
    const { letterGrade, gradePoint } =
      calculateGradeFromPercentage(internalPct);

    const record = await AcademicRecord.findOneAndUpdate(
      {
        studentId: student._id,
        semester: String(semester).trim(),
        courseCode: String(courseCode).trim().toUpperCase(),
      },
      {
        studentId: student._id,
        faculty: student.department || req.user.department || "General",
        semester: String(semester).trim(),
        courseCode: String(courseCode).trim().toUpperCase(),
        courseTitle: String(courseTitle).trim(),
        credits: Number(credits) || 3,
        attendedClasses: safeAttendedClasses,
        totalClasses: safeTotalClasses,
        hasPractical: Boolean(hasPractical),
        ...split,
        letterGrade,
        gradePoint,
      },
      { new: true, upsert: true, setDefaultsOnInsert: true },
    );

    res.json({
      success: true,
      message: "Student attendance & internal marks (50%) saved.",
      data: record,
    });
  } catch (error) {
    next(error);
  }
}
