import User from "../../models/User.js";
import PageContent from "../../models/PageContent.js";
import SiteSettings from "../../models/SiteSettings.js";
import Assignment from "../../models/student/Assignment.js";
import Submission from "../../models/student/Submission.js";
import Announcement from "../../models/student/Announcement.js";
import AcademicRecord from "../../models/student/AcademicRecord.js";
import {
  calculateInternalSplit,
  calculateGradeFromPercentage,
} from "../../utils/gradeCalc.js";
import {
  matchesScope,
  getCoursesCatalog,
  getAcademicRoster,
  findProgramme,
  resolveSubject as resolveCatalogSubject,
  buildCascadeCatalog,
} from "../../utils/academicCatalog.js";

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

function isAdminUser(user) {
  const role = String(user?.role || "")
    .trim()
    .toLowerCase();
  return role === "super admin" || role === "admin";
}

function matchesAnyDepartment(catalogDepartments = [], value = "") {
  const key = String(value || "").trim();
  if (!key) return false;
  return catalogDepartments.some((d) => matchesScope(d, key));
}

// Faculty accounts can carry an older department label that does not match any
// CMS course department. If so, use the CMS department selected in the filter.
function resolveFacultyDepartment(
  userDepartment,
  catalogDepartments = [],
  requestedDepartment = "",
) {
  const own = String(userDepartment || "").trim();
  const requested = String(requestedDepartment || "").trim();
  if (own && matchesAnyDepartment(catalogDepartments, own)) return own;
  if (requested && matchesAnyDepartment(catalogDepartments, requested)) {
    return requested;
  }
  return own || requested;
}

function canAccessDepartment(
  userDepartment,
  targetDepartment,
  catalogDepartments = [],
) {
  const own = String(userDepartment || "").trim();
  const target = String(targetDepartment || "").trim();
  if (!own) return true;
  if (matchesScope(target, own)) return true;
  if (matchesAnyDepartment(catalogDepartments, own)) return false;
  return matchesAnyDepartment(catalogDepartments, target);
}

// GET /api/faculty/overview
export async function getFacultyOverview(req, res, next) {
  try {
    const user = req.user;
    const { courses: catalogCourses, departments } = await getCoursesCatalog();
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

    // Faculty label may not match any CMS department (legacy value).
    const departmentInCatalog =
      admin || matchesAnyDepartment(departments, department);
    const scopeDepartment = departmentInCatalog ? department : "";

    // Filter CMS courses for this faculty's department (Admins see all)
    const departmentCourses =
      admin || !scopeDepartment
        ? catalogCourses
        : catalogCourses.filter((c) => matchesScope(c.department, scopeDepartment));
    const visibleCourses =
      departmentCourses.length > 0 ? departmentCourses : catalogCourses;

    // Students in this department
    const allStudents = await User.find({ role: "student", active: true })
      .select(
        "name email department programme semester section registrationCode createdAt",
      )
      .sort({ semester: 1, name: 1 });

    const scopedStudents = admin || !scopeDepartment
      ? allStudents
      : allStudents.filter(
          (s) => !s.department || matchesScope(s.department, scopeDepartment),
        );

    // Assignments scoped to department
    const allAssignments = await Assignment.find({}).sort({ createdAt: -1 });
    const scopedAssignments = admin || !scopeDepartment
      ? allAssignments
      : allAssignments.filter((a) =>
          matchesScope(a.faculty, scopeDepartment),
        );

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
    const scopedAnnouncements = admin || !scopeDepartment
      ? allAnnouncements
      : allAnnouncements.filter((ann) =>
          matchesScope(ann.targetFaculty, scopeDepartment),
        );

    // Academic records for students in scope
    const studentIds = scopedStudents.map((s) => s._id);
    const academicRecords = await AcademicRecord.find({
      studentId: { $in: studentIds },
    }).sort({ semester: 1, courseCode: 1 });

    const pendingGradingCount = submissions.filter(
      (s) => s.status !== "Graded",
    ).length;

    const siteSettings = await SiteSettings.findOne({ key: "global" }).select(
      "academicSections",
    );
    const availableSections =
      Array.isArray(siteSettings?.academicSections) &&
      siteSettings.academicSections.length > 0
        ? siteSettings.academicSections
        : ["Section A", "Section B", "Section C", "Section D"];

    res.json({
      success: true,
      portalCms,
      availableSections,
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
      departmentCourses: visibleCourses,
      // Alias used by the faculty portal dropdowns (kept backward compatible)
      courses: visibleCourses,
      catalog: buildCascadeCatalog(visibleCourses),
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
      programme,
      subjectCode,
      section,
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

    // Save under the matched CMS programme department when the faculty
    // account still has an old department label.
    const { courses, departments } = await getCoursesCatalog();
    const admin = isAdminUser(req.user);
    const programmeKey = String(
      programme || courseTitle || courseCode || "",
    ).trim();
    const matchedCourse = findProgramme(courses, {
      department: req.user.department,
      programme: programmeKey,
    });
    const requestedDepartment = String(
      matchedCourse?.department || faculty || "",
    ).trim();
    const assignedFaculty = admin
      ? String(faculty || req.user.department || "General").trim()
      : resolveFacultyDepartment(
          req.user.department,
          departments,
          requestedDepartment,
        ) || "General";

    const assignment = await Assignment.create({
      title: String(title).trim(),
      description: String(description || "").trim(),
      courseCode: String(courseCode).trim().toUpperCase(),
      courseTitle: String(courseTitle).trim(),
      department: assignedFaculty,
      programme: String(programme || "").trim(),
      subjectCode: String(subjectCode || "").trim().toUpperCase(),
      section: String(section || "").trim(),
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

    const { departments } = await getCoursesCatalog();
    if (
      !isAdminUser(req.user) &&
      !canAccessDepartment(
        req.user.department,
        assignment.faculty,
        departments,
      )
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
      programme,
      subjectCode,
      section,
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
    if (programme !== undefined)
      assignment.programme = String(programme).trim();
    if (subjectCode !== undefined)
      assignment.subjectCode = String(subjectCode).trim().toUpperCase();
    if (section !== undefined) assignment.section = String(section).trim();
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

    const { departments } = await getCoursesCatalog();
    if (
      !isAdminUser(req.user) &&
      !canAccessDepartment(
        req.user.department,
        assignment.faculty,
        departments,
      )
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
    const { departments } = await getCoursesCatalog();
    if (
      assignment &&
      !isAdminUser(req.user) &&
      !canAccessDepartment(
        req.user.department,
        assignment.faculty,
        departments,
      )
    ) {
      return res.status(403).json({
        success: false,
        message: "You can only grade submissions in your own department.",
      });
    }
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
      targetProgramme,
      targetSemester,
      targetSection,
      deadlineDate,
      ctaLabel,
      ctaLink,
      pinned,
      attachmentUrl,
      attachmentPublicId,
      attachmentName,
      attachmentType,
    } = req.body || {};

    if (!title || !summary) {
      return res.status(400).json({
        success: false,
        message: "Announcement title and summary are required.",
      });
    }

    // Save under the matched CMS programme department when the faculty
    // account still has an old department label. General notices from such
    // an account are saved as "All" so students can see them.
    const { departments, courses } = await getCoursesCatalog();
    const admin = isAdminUser(req.user);
    let resolvedFaculty;
    if (admin) {
      resolvedFaculty = String(targetFaculty || "All").trim();
    } else if (matchesAnyDepartment(departments, req.user.department)) {
      resolvedFaculty = String(req.user.department).trim();
    } else {
      const programmeKey = String(targetProgramme || "").trim();
      const isAllProgrammes = /^(all|general)$/i.test(programmeKey);
      const matchedCourse =
        programmeKey && !isAllProgrammes
          ? findProgramme(courses, {
              department: req.user.department,
              programme: programmeKey,
            })
          : null;
      resolvedFaculty = String(matchedCourse?.department || "All").trim();
    }

    const announcement = await Announcement.create({
      title: String(title).trim(),
      summary: String(summary).trim(),
      category: category || "Academic Notice",
      targetFaculty: resolvedFaculty,
      targetProgramme: String(targetProgramme || "All").trim(),
      targetSemester: String(targetSemester || "All").trim(),
      targetSection: String(targetSection || "All").trim(),
      deadlineDate: deadlineDate ? new Date(deadlineDate) : null,
      ctaLabel: String(ctaLabel || "").trim(),
      ctaLink: String(ctaLink || "").trim(),
      attachmentUrl: String(attachmentUrl || "").trim(),
      attachmentPublicId: String(attachmentPublicId || "").trim(),
      attachmentName: String(attachmentName || "").trim(),
      attachmentType: String(attachmentType || "").trim(),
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

    const { departments } = await getCoursesCatalog();
    if (
      !isAdminUser(req.user) &&
      !canAccessDepartment(
        req.user.department,
        announcement.targetFaculty,
        departments,
      )
    ) {
      return res.status(403).json({
        success: false,
        message: "You can only edit announcements in your own department.",
      });
    }

    const {
      title,
      summary,
      category,
      targetFaculty,
      targetProgramme,
      targetSemester,
      targetSection,
      deadlineDate,
      ctaLabel,
      ctaLink,
      pinned,
      attachmentUrl,
      attachmentPublicId,
      attachmentName,
      attachmentType,
    } = req.body || {};

    if (title !== undefined) announcement.title = String(title).trim();
    if (summary !== undefined) announcement.summary = String(summary).trim();
    if (category !== undefined) announcement.category = category;
    if (targetFaculty !== undefined && isAdminUser(req.user))
      announcement.targetFaculty = String(targetFaculty).trim();
    if (targetProgramme !== undefined)
      announcement.targetProgramme = String(targetProgramme).trim();
    if (targetSemester !== undefined)
      announcement.targetSemester = String(targetSemester).trim();
    if (targetSection !== undefined)
      announcement.targetSection = String(targetSection).trim();
    if (deadlineDate !== undefined) {
      announcement.deadlineDate = deadlineDate ? new Date(deadlineDate) : null;
    }
    if (ctaLabel !== undefined) announcement.ctaLabel = String(ctaLabel).trim();
    if (ctaLink !== undefined) announcement.ctaLink = String(ctaLink).trim();
    if (attachmentUrl !== undefined)
      announcement.attachmentUrl = String(attachmentUrl || "").trim();
    if (attachmentPublicId !== undefined)
      announcement.attachmentPublicId = String(attachmentPublicId || "").trim();
    if (attachmentName !== undefined)
      announcement.attachmentName = String(attachmentName || "").trim();
    if (attachmentType !== undefined)
      announcement.attachmentType = String(attachmentType || "").trim();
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
    const announcement = await Announcement.findById(req.params.id);
    if (!announcement) {
      return res
        .status(404)
        .json({ success: false, message: "Announcement not found." });
    }
    const { departments } = await getCoursesCatalog();
    if (
      !isAdminUser(req.user) &&
      !canAccessDepartment(
        req.user.department,
        announcement.targetFaculty,
        departments,
      )
    ) {
      return res.status(403).json({
        success: false,
        message: "You can only delete announcements in your own department.",
      });
    }
    await Announcement.deleteOne({ _id: announcement._id });
    res.json({ success: true, message: "Announcement deleted." });
  } catch (error) {
    next(error);
  }
}

// GET /api/faculty/catalog -> CMS cascade tree (Department -> Programme -> Semester -> Subject)
export async function getFacultyCatalog(req, res, next) {
  try {
    const { courses } = await getCoursesCatalog();
    const admin = isAdminUser(req.user);
    const department = String(req.user.department || "").trim();

    const visible = admin
      ? courses
      : courses.filter((c) => matchesScope(c.department, department));

    res.json({
      success: true,
      catalog: buildCascadeCatalog(visible.length > 0 ? visible : courses),
    });
  } catch (error) {
    next(error);
  }
}

// GET /api/faculty/roster?department=&programme=&semester=&section=&subjectCode=
export async function getFacultyRoster(req, res, next) {
  try {
    const admin = isAdminUser(req.user);
    const requestedDepartment = String(req.query.department || "").trim();
    const { departments } = await getCoursesCatalog();
    const department = admin
      ? requestedDepartment
      : resolveFacultyDepartment(
          req.user.department,
          departments,
          requestedDepartment,
        );

    const roster = await getAcademicRoster({
      department,
      programme: String(req.query.programme || "").trim(),
      semester: String(req.query.semester || "").trim(),
      section: String(req.query.section || "").trim(),
      subjectCode: String(req.query.subjectCode || "").trim().toUpperCase(),
    });

    res.json({
      success: true,
      filters: {
        department,
        programme: roster.programme,
        semester: roster.semester,
        section: roster.section,
        subjectCode: roster.subjectCode,
      },
      catalogue: roster.catalog,
      programme: roster.matchedCourse
        ? {
            id: roster.matchedCourse.id,
            code: roster.matchedCourse.code,
            title: roster.matchedCourse.title,
            department: roster.matchedCourse.department,
          }
        : null,
      subjects: roster.subjectList,
      sections: roster.sections,
      students: roster.students,
      academicRecords: roster.academicRecords,
    });
  } catch (error) {
    next(error);
  }
}

// POST /api/faculty/academics/bulk -> Save attendance & internal marks for a filtered roster.
// Subjects are accepted ONLY from the CMS course syllabus.
export async function bulkUpsertAcademicRecords(req, res, next) {
  try {
    const {
      department,
      programme,
      semester,
      section,
      subjectCode,
      subjectTitle,
      credits,
      records,
    } = req.body || {};

    if (!programme || !semester) {
      return res.status(400).json({
        success: false,
        message: "Programme and semester are required.",
      });
    }

    if (!Array.isArray(records) || records.length === 0) {
      return res.status(400).json({
        success: false,
        message: "At least one student record is required.",
      });
    }

    const { courses, departments } = await getCoursesCatalog();
    const admin = isAdminUser(req.user);
    const course = findProgramme(courses, { department, programme });

    if (!course) {
      return res.status(400).json({
        success: false,
        message: "Select a programme from the CMS course catalog.",
      });
    }

    if (!admin && !canAccessDepartment(req.user.department, course.department, departments)) {
      return res.status(403).json({
        success: false,
        message: "You can only manage courses in your own department.",
      });
    }

    const subject = resolveCatalogSubject(course, {
      semester,
      subjectCode,
      subjectTitle,
    });

    if (!subject) {
      return res.status(400).json({
        success: false,
        message:
          "Subject must be selected from the CMS syllabus for this programme and semester.",
      });
    }

    const cleanSemester = String(semester).trim();
    const resolvedDepartment = String(
      course.department || department || req.user.department || "",
    ).trim();
    const savedRecords = [];
    const skipped = [];

    for (const entry of records) {
      const studentId = entry?.studentId;
      const student = studentId ? await User.findById(studentId) : null;

      if (!student || student.role !== "student") {
        skipped.push({ studentId: String(studentId || ""), reason: "Student not found." });
        continue;
      }

      if (
        !admin &&
        student.department &&
        !canAccessDepartment(req.user.department, student.department, departments)
      ) {
        skipped.push({
          studentId: String(student._id),
          reason: "Student is outside your department.",
        });
        continue;
      }

      const safeTotalClasses = Math.max(0, Number(entry.totalClasses) || 0);
      const safeAttendedClasses = Math.max(
        0,
        Math.min(safeTotalClasses, Number(entry.attendedClasses) || 0),
      );

      const split = calculateInternalSplit({
        hasPractical: Boolean(entry.hasPractical),
        internalMarks: entry.internalMarks,
        practicalMarks: entry.practicalMarks,
      });

      const internalPct = (split.totalInternalMarks / 50) * 100;
      const { letterGrade, gradePoint } =
        calculateGradeFromPercentage(internalPct);

      const resolvedSection = String(
        entry.section || section || student.section || "",
      ).trim();

      const record = await AcademicRecord.findOneAndUpdate(
        {
          studentId: student._id,
          semester: cleanSemester,
          courseCode: subject.code,
        },
        {
          studentId: student._id,
          faculty: resolvedDepartment || "General",
          department: resolvedDepartment,
          programme: course.title,
          semester: cleanSemester,
          section: resolvedSection,
          courseCode: subject.code,
          courseTitle: subject.title,
          subjectCode: subject.code,
          subjectTitle: subject.title,
          credits: Number(credits ?? subject.credits) || 3,
          attendedClasses: safeAttendedClasses,
          totalClasses: safeTotalClasses,
          hasPractical: Boolean(entry.hasPractical),
          ...split,
          letterGrade,
          gradePoint,
        },
        { new: true, upsert: true, setDefaultsOnInsert: true },
      );

      savedRecords.push(record);
    }

    res.json({
      success: true,
      message: `Attendance & internal marks saved for ${savedRecords.length} student(s).`,
      programme: { code: course.code, title: course.title },
      subject,
      data: savedRecords,
      skipped,
    });
  } catch (error) {
    next(error);
  }
}
