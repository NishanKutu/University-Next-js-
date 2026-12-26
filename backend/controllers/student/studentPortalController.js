import User from "../../models/User.js";
import PageContent from "../../models/PageContent.js";
import Assignment from "../../models/student/Assignment.js";
import Submission from "../../models/student/Submission.js";
import Announcement from "../../models/student/Announcement.js";
import AcademicRecord from "../../models/student/AcademicRecord.js";
import {
  matchesScope,
  matchesSectionScope,
  findProgramme,
  getCoursesCatalog,
  buildCascadeCatalog,
} from "../../utils/academicCatalog.js";

const DEFAULT_STUDENT_PORTAL_CMS = {
  brandTitle: "Student",
  brandAccent: "Portal",
  brandSubtitle: "Academic Workspace",
  navSectionTitle: "Student Navigation",
  headerSubtitle: "Student Academic Dashboard & Coursework",
  publicSiteLabel: "Public Site",
  catalogButtonLabel: "Full Course Catalog",
  navItems: [
    { href: "/student", label: "Faculty & Courses", icon: "BookOpen" },
    {
      href: "/student/assignments",
      label: "Assignments & PDFs",
      icon: "FileText",
    },
    {
      href: "/student/announcements",
      label: "Announcements & Notices",
      icon: "Bell",
    },
    {
      href: "/student/academics",
      label: "Attendance & Grades",
      icon: "BarChart3",
    },
    { href: "/student/board-exams", label: "Board Exam", icon: "Award" },
  ],
  dashboard: {
    welcomePrefix: "Welcome back,",
    departmentPrefix: "Department of",
    lockNotice: "Academic record & enrollment managed by Administration",
    enrolledBadge: "YOUR ENROLLED PROGRAMME",
    curriculumHeading: "Curriculum & Core Modules (Synced with CMS)",
    kpiLabels: {
      programmes: "Department Programmes",
      assignments: "Pending Assignments",
      notices: "Active Notices",
      attendance: "Overall Attendance",
    },
  },
  academics: {
    badge: "Internal Evaluation & Attendance",
    title: "Attendance & Internal Grades",
    attendanceThreshold: 75,
    summaryLabels: {
      attendance: "Cumulative Attendance",
      internal: "Avg. Total Internal (out of 50)",
      credits: "Enrolled Credits",
      forwardedBadge: "Forwarded to Board Exam",
      eligibleLabel: "Eligible",
      lowAttendanceLabel: "Low Attendance",
    },
    tabs: {
      attendance: "Attendance",
      practical: "Practical (25%)",
      internal: "Final Internal Grade (50%)",
    },
    emptyMessage: "No attendance or internal grade records published yet.",
  },
  boardExams: {
    badge: "Published Board Results",
    title: "Board Exam Results",
    subtitlePrefix: "Official semester results uploaded by Administration for",
    publishedLabel: "Published",
    pendingLabel: "Pending",
    emptyMessage: "No board exam results uploaded yet.",
  },
  assignments: {
    title: "Course Assignments & PDF Submission",
    submitLabel: "Submit PDF",
    resubmitLabel: "Resubmit PDF",
    unsubmitLabel: "Unsubmit",
    uploadingLabel: "Uploading PDF...",
    lockedNotice:
      "This submission has been graded by faculty and is locked from further edits or unsubmission.",
    emptyMessagePrefix: "No active assignments posted for",
  },
  announcements: {
    badge: "Notice Board & Deadlines",
    title: "Announcements, Exam Forms & Event Registrations",
    subtitlePrefix:
      "Stay updated on examination form submission windows, campus event registrations, and notices for",
    pinnedLabel: "PINNED",
    defaultCtaLabel: "Open Details",
    emptyMessage: "No announcements found in this category.",
  },
};

// GET /api/student/overview
export async function getStudentOverview(req, res, next) {
  try {
    const user = req.user;
    const { courses: catalogCourses, departments } = await getCoursesCatalog();

    const portalCmsDoc = await PageContent.findOneAndUpdate(
      { slug: "student-portal" },
      {
        $setOnInsert: {
          slug: "student-portal",
          title: "Student Portal",
          data: DEFAULT_STUDENT_PORTAL_CMS,
          updatedBy: "system",
        },
      },
      { upsert: true, new: true },
    );
    const portalCms = portalCmsDoc?.data || DEFAULT_STUDENT_PORTAL_CMS;

    const department =
      user.department?.trim() || departments[0] || "Engineering";
    const semester = user.semester?.trim() || "Semester 1";

    // Filter CMS courses belonging to the student's Department
    const departmentCourses = catalogCourses.filter((c) =>
      matchesScope(c.department, department),
    );

    const visibleCourses =
      departmentCourses.length > 0 ? departmentCourses : catalogCourses;

    // Find the student's exact enrolled Programme inside CMS courses
    const enrolledCourse =
      findProgramme(visibleCourses, {
        department,
        programme: user.programme || "",
      }) ||
      visibleCourses[0] ||
      null;

    const programme =
      user.programme?.trim() ||
      enrolledCourse?.title ||
      enrolledCourse?.name ||
      "";

    const curriculumGroups = enrolledCourse?.extractedCurriculum || [];

    // Do NOT auto-create announcements or assignments here.
    // They appear only after Admin or Faculty add them.

    // Assignments scoped to Department + Programme + Semester + Section
    const allAssignments = await Assignment.find({}).sort({ dueDate: 1 });
    const scopedAssignments = allAssignments.filter(
      (a) =>
        matchesScope(a.faculty, department) &&
        matchesScope(a.programme, programme) &&
        matchesScope(a.semester, semester) &&
        matchesSectionScope(a.section, user.section || ""),
    );

    const submissions = await Submission.find({ studentId: user._id });
    const subMap = new Map(submissions.map((s) => [String(s.assignmentId), s]));

    const assignmentsWithStatus = scopedAssignments.map((a) => ({
      ...a.toObject(),
      submission: subMap.get(String(a._id)) || null,
    }));

    // Announcements scoped to Department + Programme + Semester + Section
    const allAnnouncements = await Announcement.find({}).sort({
      pinned: -1,
      createdAt: -1,
    });
    const scopedAnnouncements = allAnnouncements.filter(
      (ann) =>
        matchesScope(ann.targetFaculty, department) &&
        matchesScope(ann.targetProgramme, programme) &&
        matchesScope(ann.targetSemester, semester) &&
        matchesSectionScope(ann.targetSection, user.section || ""),
    );

    // Attendance & Grades
    const records = await AcademicRecord.find({ studentId: user._id }).sort({
      semester: 1,
      courseCode: 1,
    });

    res.json({
      success: true,
      portalCms,
      profile: {
        id: user._id,
        name: user.name,
        email: user.email,
        department,
        faculty: department,
        programme,
        semester,
        section: user.section || "",
        registrationCode: user.registrationCode || "",
      },
      availableDepartments: departments,
      catalog: buildCascadeCatalog(visibleCourses),
      departmentCourses: visibleCourses,
      enrolledCourse: enrolledCourse
        ? {
            ...enrolledCourse,
            extractedCurriculum: curriculumGroups,
          }
        : null,
      assignments: assignmentsWithStatus,
      announcements: scopedAnnouncements,
      academicRecords: records,
    });
  } catch (error) {
    next(error);
  }
}

// DELETE /api/student/assignments/:id/submit
export async function unsubmitStudentAssignment(req, res, next) {
  try {
    const submission = await Submission.findOne({
      assignmentId: req.params.id,
      studentId: req.user._id,
    });

    if (!submission) {
      return res
        .status(404)
        .json({ success: false, message: "No submission found to unsubmit." });
    }

    if (submission.status === "Graded") {
      return res.status(403).json({
        success: false,
        message:
          "This assignment has already been graded by faculty and cannot be unsubmitted.",
      });
    }

    await Submission.deleteOne({ _id: submission._id });

    res.json({
      success: true,
      message: "Assignment submission withdrawn (unsubmitted).",
    });
  } catch (error) {
    next(error);
  }
}

// POST /api/student/assignments/:id/submit
export async function submitStudentAssignment(req, res, next) {
  try {
    const { pdfUrl, pdfPublicId, fileName, notes } = req.body || {};
    if (!pdfUrl) {
      return res
        .status(400)
        .json({ success: false, message: "Please upload a PDF file first." });
    }

    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) {
      return res
        .status(404)
        .json({ success: false, message: "Assignment not found." });
    }

    const existing = await Submission.findOne({
      assignmentId: assignment._id,
      studentId: req.user._id,
    });

    if (existing?.status === "Graded") {
      return res.status(403).json({
        success: false,
        message:
          "This assignment has already been graded and cannot be modified.",
      });
    }

    const submission = await Submission.findOneAndUpdate(
      { assignmentId: assignment._id, studentId: req.user._id },
      {
        assignmentId: assignment._id,
        studentId: req.user._id,
        studentName: req.user.name,
        studentEmail: req.user.email,
        registrationCode: req.user.registrationCode || "",
        pdfUrl: String(pdfUrl).trim(),
        pdfPublicId: String(pdfPublicId || "").trim(),
        fileName: String(fileName || "submission.pdf").trim(),
        notes: String(notes || "").trim(),
        status: existing ? "Resubmitted" : "Submitted",
      },
      { new: true, upsert: true, setDefaultsOnInsert: true },
    );

    res.json({
      success: true,
      message: existing
        ? "Assignment PDF resubmitted successfully."
        : "Assignment PDF submitted successfully.",
      data: submission,
    });
  } catch (error) {
    next(error);
  }
}
