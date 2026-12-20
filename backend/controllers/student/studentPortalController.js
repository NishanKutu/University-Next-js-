import User from "../../models/User.js";
import PageContent from "../../models/PageContent.js";
import Assignment from "../../models/student/Assignment.js";
import Submission from "../../models/student/Submission.js";
import Announcement from "../../models/student/Announcement.js";
import AcademicRecord from "../../models/student/AcademicRecord.js";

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

function matchesScope(targetVal = "All", studentVal = "") {
  const target = String(targetVal || "All")
    .trim()
    .toLowerCase();
  if (!target || target === "all" || target === "general") return true;
  const student = String(studentVal || "")
    .trim()
    .toLowerCase();
  if (!student) return true;
  return student.includes(target) || target.includes(student);
}

// Extract flat CMS courses & available departments from PageContent("courses")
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

// Extract Year -> Terms -> Modules (with credits) while keeping `items` for backwards compatibility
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

async function ensureInitialStudentData(
  user,
  department,
  programme,
  semester,
  cmsModules,
) {
  // 1. Atomic Announcement seeding (no duplicates on concurrent requests)
  await Announcement.findOneAndUpdate(
    { title: "End-Semester Examination Form Submission Open" },
    {
      $setOnInsert: {
        title: "End-Semester Examination Form Submission Open",
        summary:
          "All regular and partial students must verify their enrolled subjects and submit the online exam registration form before the deadline.",
        category: "Exam Form",
        targetFaculty: "All",
        targetSemester: "All",
        deadlineDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        ctaLabel: "View Exam Guidelines",
        ctaLink: "/events",
        pinned: true,
        postedBy: "Office of Examinations",
      },
    },
    { upsert: true },
  );

  // 2. Atomic Assignment seeding scoped to Department + Semester
  const defaultTitle = `${programme || department} — Core Case Study & Architecture Report`;
  await Assignment.findOneAndUpdate(
    { title: defaultTitle, faculty: department, semester },
    {
      $setOnInsert: {
        title: defaultTitle,
        description: `Complete the core module assignment for ${programme || department} (${semester}) and upload your formatted PDF report.`,
        courseCode: "CORE-101",
        courseTitle: programme || department,
        faculty: department,
        semester,
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        maxMarks: 100,
        createdByName: `${department} Faculty`,
      },
    },
    { upsert: true },
  );

  // 3. Atomic AcademicRecord seeding built from real CMS syllabus modules & credits
  const existingRecordCount = await AcademicRecord.countDocuments({
    studentId: user._id,
    semester,
  });

  if (existingRecordCount === 0) {
    const flatSubjects = cmsModules
      .flatMap((g) => {
        if (Array.isArray(g.terms) && g.terms.length > 0) {
          return g.terms.flatMap((t) => t.modules || []);
        }
        return Array.isArray(g.modules)
          ? g.modules
          : (g.items || []).map((title) => ({ title, credits: null }));
      })
      .filter((m) => m && m.title);

    const subjectsToSeed =
      flatSubjects.length > 0
        ? flatSubjects.slice(0, 4)
        : [
            { title: "Core Departmental Foundations", credits: 3 },
            { title: "Applied Practical Lab & Studio", credits: 3 },
            { title: "Quantitative & Analytical Methods", credits: 3 },
          ];

    for (let i = 0; i < subjectsToSeed.length; i += 1) {
      const code = `MOD-${101 + i}`;
      const subj = subjectsToSeed[i];
      await AcademicRecord.findOneAndUpdate(
        { studentId: user._id, semester, courseCode: code },
        {
          $setOnInsert: {
            studentId: user._id,
            faculty: department,
            semester,
            courseCode: code,
            courseTitle: subj.title,
            credits: subj.credits || 3,
            attendedClasses: 22 + i,
            totalClasses: 26 + i,
            internalMarks: 32 + i,
            finalMarks: 46 + i,
            letterGrade: i === 0 ? "A" : "A-",
            gradePoint: i === 0 ? 4.0 : 3.7,
          },
        },
        { upsert: true },
      );
    }
  }
}

// GET /api/student/overview
export async function getStudentOverview(req, res, next) {
  try {
    const user = req.user;
    const { rawCourses, departments } = await getCmsCatalog();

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
    const departmentCourses = rawCourses.filter((c) =>
      matchesScope(c?.department || c?.school || c?.faculty, department),
    );

    const visibleCourses =
      departmentCourses.length > 0 ? departmentCourses : rawCourses;

    // Find the student's exact enrolled Programme inside CMS courses
    const enrolledCourse =
      visibleCourses.find(
        (c) =>
          user.programme &&
          String(c?.title || c?.name || "")
            .toLowerCase()
            .includes(user.programme.toLowerCase()),
      ) ||
      visibleCourses[0] ||
      null;

    const programme =
      user.programme?.trim() ||
      enrolledCourse?.title ||
      enrolledCourse?.name ||
      "";

    const curriculumGroups = extractProgrammeModules(enrolledCourse);

    await ensureInitialStudentData(
      user,
      department,
      programme,
      semester,
      curriculumGroups,
    );

    // Assignments scoped to Department + Semester
    const allAssignments = await Assignment.find({}).sort({ dueDate: 1 });
    const scopedAssignments = allAssignments.filter(
      (a) =>
        matchesScope(a.faculty, department) &&
        matchesScope(a.semester, semester),
    );

    const submissions = await Submission.find({ studentId: user._id });
    const subMap = new Map(submissions.map((s) => [String(s.assignmentId), s]));

    const assignmentsWithStatus = scopedAssignments.map((a) => ({
      ...a.toObject(),
      submission: subMap.get(String(a._id)) || null,
    }));

    // Announcements scoped to Department + Semester
    const allAnnouncements = await Announcement.find({}).sort({
      pinned: -1,
      createdAt: -1,
    });
    const scopedAnnouncements = allAnnouncements.filter(
      (ann) =>
        matchesScope(ann.targetFaculty, department) &&
        matchesScope(ann.targetSemester, semester),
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
        registrationCode: user.registrationCode || "",
      },
      availableDepartments: departments,
      departmentCourses: visibleCourses.map((c) => ({
        ...c,
        extractedCurriculum: extractProgrammeModules(c),
      })),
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
    const { pdfUrl, fileName, notes } = req.body || {};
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
