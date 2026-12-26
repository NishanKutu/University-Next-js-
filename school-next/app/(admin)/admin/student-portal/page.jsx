"use client";

import * as React from "react";
import Link from "next/link";
import { API_BASE_URL } from "@/lib/authSession";
import {
  getDepartments,
  getProgrammes,
  getSemesters,
  getSubjects,
  getSemesterOptions,
  normalizeKey,
} from "@/lib/academicCascade";
import AdminBoardExamPanel from "@/components/admin/AdminBoardExamPanel";
import { uploadAnnouncementAttachment } from "@/lib/uploadAnnouncementAttachment";
import { Button } from "@/components/ui/button";
import {
  Award,
  BarChart3,
  Bell,
  BookOpen,
  FileText,
  Loader2,
  Plus,
  Save,
  Trash2,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  RotateCcw,
  GraduationCap,
  Users,
  Search,
} from "lucide-react";

const TABS = [
  { id: "board-exams", label: "Board Exam", icon: Award },
  { id: "academics", label: "Attendance & Grades", icon: BarChart3 },
  { id: "announcements", label: "Announcements", icon: Bell },
  { id: "assignments", label: "Assignments", icon: FileText },
  { id: "faculty-courses", label: "Faculty & Courses", icon: BookOpen },
  { id: "semester-promotion", label: "Semester Promotion", icon: GraduationCap },
];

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

function mergeStudentCms(incoming = {}) {
  return {
    ...DEFAULT_STUDENT_PORTAL_CMS,
    ...incoming,
    navItems:
      Array.isArray(incoming.navItems) && incoming.navItems.length > 0
        ? incoming.navItems
        : DEFAULT_STUDENT_PORTAL_CMS.navItems,
    dashboard: {
      ...DEFAULT_STUDENT_PORTAL_CMS.dashboard,
      ...(incoming.dashboard || {}),
      kpiLabels: {
        ...DEFAULT_STUDENT_PORTAL_CMS.dashboard.kpiLabels,
        ...(incoming.dashboard?.kpiLabels || {}),
      },
    },
    academics: {
      ...DEFAULT_STUDENT_PORTAL_CMS.academics,
      ...(incoming.academics || {}),
      summaryLabels: {
        ...DEFAULT_STUDENT_PORTAL_CMS.academics.summaryLabels,
        ...(incoming.academics?.summaryLabels || {}),
      },
      tabs: {
        ...DEFAULT_STUDENT_PORTAL_CMS.academics.tabs,
        ...(incoming.academics?.tabs || {}),
      },
    },
    boardExams: {
      ...DEFAULT_STUDENT_PORTAL_CMS.boardExams,
      ...(incoming.boardExams || {}),
    },
    assignments: {
      ...DEFAULT_STUDENT_PORTAL_CMS.assignments,
      ...(incoming.assignments || {}),
    },
    announcements: {
      ...DEFAULT_STUDENT_PORTAL_CMS.announcements,
      ...(incoming.announcements || {}),
    },
  };
}

function getAuthHeaders() {
  return { "Content-Type": "application/json" };
}

function Field({ label, value, onChange, type = "text", multiline = false }) {
  return (
    <div className="space-y-1">
      <label className="block text-[11px] font-bold tracking-wide text-muted-foreground uppercase">
        {label}
      </label>
      {multiline ? (
        <textarea
          rows={2}
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value)}
          className="w-full rounded-xl border border-border/80 bg-background px-3 py-2 text-xs text-foreground focus:border-emerald-500 focus:outline-none"
        />
      ) : (
        <input
          type={type}
          value={value ?? ""}
          onChange={(e) =>
            onChange(
              type === "number" ? Number(e.target.value) : e.target.value,
            )
          }
          className="w-full rounded-xl border border-border/80 bg-background px-3 py-2 text-xs text-foreground focus:border-emerald-500 focus:outline-none"
        />
      )}
    </div>
  );
}

export default function AdminStudentPortalPage() {
  const [activeTab, setActiveTab] = React.useState("board-exams");
  const [loading, setLoading] = React.useState(true);
  const [savingId, setSavingId] = React.useState("");
  const [banner, setBanner] = React.useState({ type: "", text: "" });

  const [portalCms, setPortalCms] = React.useState(DEFAULT_STUDENT_PORTAL_CMS);
  const [courses, setCourses] = React.useState([]);
  const [catalog, setCatalog] = React.useState({});
  const [availableSections, setAvailableSections] = React.useState([]);
  const [records, setRecords] = React.useState([]);
  const [students, setStudents] = React.useState([]);
  const [announcements, setAnnouncements] = React.useState([]);
  const [assignments, setAssignments] = React.useState([]);

  // Classroom semester promotion draft
  const [promo, setPromo] = React.useState({
    department: "",
    programme: "",
    semester: "",
    section: "",
    targetSemester: "",
  });

  // Draft edits for records (keyed by record._id)
  const [academicDrafts, setAcademicDrafts] = React.useState({});

  // Attendance & Grades filters
  const [academicFilter, setAcademicFilter] = React.useState({
    department: "",
    programme: "",
    semester: "",
    section: "",
    subject: "",
    search: "",
  });

  // New Announcement form
  const [newAnn, setNewAnn] = React.useState({
    title: "",
    summary: "",
    category: "Exam Form",
    targetFaculty: "All",
    targetProgramme: "All",
    targetSemester: "All",
    targetSection: "All",
    deadlineDate: "",
    ctaLabel: "View Details",
    ctaLink: "",
    pinned: false,
  });
  const [newAnnFile, setNewAnnFile] = React.useState(null);
  const newAnnFileInputRef = React.useRef(null);

  // New Assignment form
  const [newAssign, setNewAssign] = React.useState({
    title: "",
    description: "",
    department: "",
    programme: "",
    subjectCode: "",
    section: "",
    courseCode: "",
    courseTitle: "",
    faculty: "All",
    semester: "",
    dueDate: "",
    maxMarks: 100,
  });

  const showBanner = (type, text) => {
    setBanner({ type, text });
    setTimeout(() => setBanner({ type: "", text: "" }), 4000);
  };

  const fetchOverview = React.useCallback(async (options = {}) => {
    const silent = Boolean(options.silent);
    if (!silent) setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/admin/student-portal/overview`, {
        cache: "no-store",
        credentials: "include",
        headers: getAuthHeaders(),
      });
      const json = await res.json();
      if (!res.ok)
        throw new Error(json.message || "Failed to load portal data.");

      setPortalCms(mergeStudentCms(json.portalCms || {}));
      setCourses(json.courses || []);
      setCatalog(json.catalog || {});
      setAvailableSections(json.availableSections || []);
      setRecords(json.academicRecords || []);
      setStudents(json.students || []);
      setAnnouncements(json.announcements || []);
      setAssignments(json.assignments || []);

      const aDraft = {};
      (json.academicRecords || []).forEach((r) => {
        aDraft[r._id] = {
          attendedClasses: r.attendedClasses ?? 0,
          totalClasses: r.totalClasses ?? 0,
          internalMarks: r.internalMarks ?? 0,
          practicalMarks: r.practicalMarks ?? 0,
          hasPractical: Boolean(r.hasPractical),
          letterGrade: r.letterGrade || "A",
        };
      });
      setAcademicDrafts(aDraft);
    } catch (err) {
      showBanner("error", err.message);
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchOverview();
  }, [fetchOverview]);

  // CMS cascade options for assignment & announcement forms
  const adminDepartments = getDepartments(catalog);
  const assignFormProgrammes = getProgrammes(catalog, newAssign.department);
  const assignFormProgramme =
    assignFormProgrammes.find(
      (p) => normalizeKey(p.title) === normalizeKey(newAssign.programme),
    ) || null;
  const assignFormSemesters = getSemesters(assignFormProgramme);
  const assignFormSubjects = getSubjects(
    assignFormProgramme,
    newAssign.semester,
  );
  const annProgrammes = getProgrammes(catalog, newAnn.targetFaculty);
  const annSemesterOptions = getSemesterOptions(catalog, newAnn.targetFaculty);

  // Semester promotion filters and options come from real student accounts.
  const promoMatchesClass = (s, opts = promo) =>
    (!opts.department ||
      normalizeKey(s.department) === normalizeKey(opts.department)) &&
    (!opts.programme ||
      normalizeKey(s.programme) === normalizeKey(opts.programme)) &&
    (!opts.semester || normalizeKey(s.semester) === normalizeKey(opts.semester));

  const promoDepartments = Array.from(
    new Set(
      students
        .map((s) => String(s.department || "").trim())
        .filter(Boolean),
    ),
  ).sort();
  const promoProgrammes = Array.from(
    new Set(
      students
        .filter((s) => promoMatchesClass(s, { ...promo, programme: "", semester: "" }))
        .map((s) => String(s.programme || "").trim())
        .filter(Boolean),
    ),
  ).sort();
  const promoCurrentSemesters = Array.from(
    new Set(
      students
        .filter((s) => promoMatchesClass(s, { ...promo, semester: "" }))
        .map((s) => String(s.semester || "").trim())
        .filter(Boolean),
    ),
  ).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  const promoSections = Array.from(
    new Set(
      students
        .filter((s) => promoMatchesClass(s))
        .map((s) => String(s.section || "").trim())
        .filter(Boolean),
    ),
  ).sort();
  const promoMatchedStudents = students.filter(
    (s) =>
      promoMatchesClass(s) &&
      (!promo.section ||
        normalizeKey(s.section) === normalizeKey(promo.section)),
  );

  const promoTargetOptions = (() => {
    const opts = new Set();
    getSemesterOptions(catalog, promo.department, promo.programme).forEach((s) =>
      opts.add(s),
    );
    if (opts.size === 0) {
      for (let i = 1; i <= 8; i += 1) opts.add(`Semester ${i}`);
    }
    return Array.from(opts).sort((a, b) =>
      a.localeCompare(b, undefined, { numeric: true }),
    );
  })();

  // Attendance & Grades filter helpers (fields come from the record, with the
  // linked student profile as fallback for older rows).
  const recordMeta = (rec) => ({
    department: String(rec.department || rec.studentId?.department || "").trim(),
    programme: String(rec.programme || rec.studentId?.programme || "").trim(),
    semester: String(rec.semester || rec.studentId?.semester || "").trim(),
    section: String(rec.section || rec.studentId?.section || "").trim(),
    subject: `${rec.courseCode || ""} • ${rec.courseTitle || ""}`.trim(),
  });

  const academicMatches = (rec, opts = academicFilter) => {
    const meta = recordMeta(rec);
    const needle = String(opts.search || "").trim().toLowerCase();
    return (
      (!opts.department ||
        normalizeKey(meta.department) === normalizeKey(opts.department)) &&
      (!opts.programme ||
        normalizeKey(meta.programme) === normalizeKey(opts.programme)) &&
      (!opts.semester ||
        normalizeKey(meta.semester) === normalizeKey(opts.semester)) &&
      (!opts.section || normalizeKey(meta.section) === normalizeKey(opts.section)) &&
      (!opts.subject || normalizeKey(meta.subject) === normalizeKey(opts.subject)) &&
      (!needle ||
        [
          rec.studentId?.name,
          rec.studentId?.email,
          rec.studentId?.registrationCode,
          rec.courseCode,
          rec.courseTitle,
        ]
          .map((v) => String(v || "").toLowerCase())
          .some((v) => v.includes(needle)))
    );
  };

  const uniqueSorted = (values) =>
    Array.from(new Set(values.filter(Boolean))).sort((a, b) =>
      a.localeCompare(b, undefined, { numeric: true }),
    );

  const academicDepartments = uniqueSorted(
    records.map((r) => recordMeta(r).department),
  );
  const academicProgrammes = uniqueSorted(
    records
      .filter((r) =>
        academicMatches(r, {
          ...academicFilter,
          programme: "",
          semester: "",
          section: "",
          subject: "",
          search: "",
        }),
      )
      .map((r) => recordMeta(r).programme),
  );
  const academicSemesters = uniqueSorted(
    records
      .filter((r) =>
        academicMatches(r, {
          ...academicFilter,
          semester: "",
          section: "",
          subject: "",
          search: "",
        }),
      )
      .map((r) => recordMeta(r).semester),
  );
  const academicSections = uniqueSorted(
    records
      .filter((r) =>
        academicMatches(r, {
          ...academicFilter,
          section: "",
          subject: "",
          search: "",
        }),
      )
      .map((r) => recordMeta(r).section),
  );
  const academicSubjects = uniqueSorted(
    records
      .filter((r) =>
        academicMatches(r, {
          ...academicFilter,
          subject: "",
          search: "",
        }),
      )
      .map((r) => recordMeta(r).subject),
  );
  const filteredRecords = records.filter((rec) => academicMatches(rec));
  const hasAcademicFilter = Boolean(
    academicFilter.department ||
      academicFilter.programme ||
      academicFilter.semester ||
      academicFilter.section ||
      academicFilter.subject ||
      academicFilter.search.trim(),
  );

  // CMS state updaters
  const updateCmsTop = (key, value) => {
    setPortalCms((prev) => ({ ...prev, [key]: value }));
  };

  const updateCmsSection = (section, key, value) => {
    setPortalCms((prev) => ({
      ...prev,
      [section]: { ...prev[section], [key]: value },
    }));
  };

  const updateCmsDeep = (section, sub, key, value) => {
    setPortalCms((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [sub]: { ...prev[section][sub], [key]: value },
      },
    }));
  };

  const updateNavItem = (index, key, value) => {
    setPortalCms((prev) => ({
      ...prev,
      navItems: prev.navItems.map((item, idx) =>
        idx === index ? { ...item, [key]: value } : item,
      ),
    }));
  };

  const handleSaveAcademic = async (recordId) => {
    setSavingId(recordId);
    try {
      const res = await fetch(
        `${API_BASE_URL}/admin/student-portal/academics/${recordId}`,
        {
          method: "PUT",
          credentials: "include",
          headers: getAuthHeaders(),
          body: JSON.stringify(academicDrafts[recordId] || {}),
        },
      );
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || "Save failed.");
      setRecords((prev) =>
        prev.map((r) => (r._id === recordId ? json.data : r)),
      );
      showBanner("success", "Attendance & internal grade updated.");
    } catch (err) {
      showBanner("error", err.message);
    } finally {
      setSavingId("");
    }
  };

  const handleCreateAnnouncement = async (e) => {
    e.preventDefault();
    setSavingId("new-ann");
    try {
      const uploaded = await uploadAnnouncementAttachment(newAnnFile);
      const res = await fetch(
        `${API_BASE_URL}/admin/student-portal/announcements`,
        {
          method: "POST",
          credentials: "include",
          headers: getAuthHeaders(),
          body: JSON.stringify({ ...newAnn, ...(uploaded || {}) }),
        },
      );
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || "Create failed.");
      setAnnouncements((prev) => [json.data, ...prev]);
      setNewAnn({
        title: "",
        summary: "",
        category: "Exam Form",
        targetFaculty: "All",
        targetProgramme: "All",
        targetSemester: "All",
        targetSection: "All",
        deadlineDate: "",
        ctaLabel: "View Details",
        ctaLink: "",
        pinned: false,
      });
      setNewAnnFile(null);
      if (newAnnFileInputRef.current) newAnnFileInputRef.current.value = "";
      showBanner("success", "Announcement published.");
    } catch (err) {
      showBanner("error", err.message);
    } finally {
      setSavingId("");
    }
  };

  const handleDeleteAnnouncement = async (id) => {
    try {
      const res = await fetch(
        `${API_BASE_URL}/admin/student-portal/announcements/${id}`,
        { method: "DELETE", credentials: "include", headers: getAuthHeaders() },
      );
      if (!res.ok) throw new Error("Delete failed.");
      setAnnouncements((prev) => prev.filter((a) => a._id !== id));
      showBanner("success", "Announcement removed.");
    } catch (err) {
      showBanner("error", err.message);
    }
  };

  const handleCreateAssignment = async (e) => {
    e.preventDefault();
    if (!newAssign.courseCode || !newAssign.courseTitle || !newAssign.semester) {
      showBanner(
        "error",
        "Select programme, semester, and subject from the CMS catalog.",
      );
      return;
    }
    setSavingId("new-assign");
    try {
      const res = await fetch(
        `${API_BASE_URL}/admin/student-portal/assignments`,
        {
          method: "POST",
          credentials: "include",
          headers: getAuthHeaders(),
          body: JSON.stringify(newAssign),
        },
      );
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || "Create failed.");
      setAssignments((prev) => [json.data, ...prev]);
      setNewAssign({
        title: "",
        description: "",
        department: "",
        programme: "",
        subjectCode: "",
        section: "",
        courseCode: "",
        courseTitle: "",
        faculty: "All",
        semester: "",
        dueDate: "",
        maxMarks: 100,
      });
      showBanner("success", "Assignment created.");
    } catch (err) {
      showBanner("error", err.message);
    } finally {
      setSavingId("");
    }
  };

  const handleDeleteAssignment = async (id) => {
    try {
      const res = await fetch(
        `${API_BASE_URL}/admin/student-portal/assignments/${id}`,
        { method: "DELETE", credentials: "include", headers: getAuthHeaders() },
      );
      if (!res.ok) throw new Error("Delete failed.");
      setAssignments((prev) => prev.filter((a) => a._id !== id));
      showBanner("success", "Assignment deleted.");
    } catch (err) {
      showBanner("error", err.message);
    }
  };

  const handlePromoteSemester = async () => {
    if (!promo.semester || !promo.targetSemester) {
      showBanner(
        "error",
        "Select the current semester and the new semester.",
      );
      return;
    }
    if (normalizeKey(promo.semester) === normalizeKey(promo.targetSemester)) {
      showBanner(
        "error",
        "New semester must be different from the current semester.",
      );
      return;
    }
    if (promoMatchedStudents.length === 0) {
      showBanner("error", "No students match the selected group.");
      return;
    }

    const confirmed =
      typeof window === "undefined" ||
      window.confirm(
        `Move ${promoMatchedStudents.length} student(s) from ${promo.semester} to ${promo.targetSemester}?`,
      );
    if (!confirmed) return;

    setSavingId("semester-promotion");
    try {
      const res = await fetch(
        `${API_BASE_URL}/admin/student-portal/classroom-semester`,
        {
          method: "PUT",
          credentials: "include",
          headers: getAuthHeaders(),
          body: JSON.stringify({
            department: promo.department,
            programme: promo.programme,
            currentSemester: promo.semester,
            section: promo.section,
            targetSemester: promo.targetSemester,
          }),
        },
      );
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || "Semester update failed.");
      await fetchOverview({ silent: true });
      setPromo((prev) => ({ ...prev, targetSemester: "" }));
      showBanner("success", json.message || "Semester updated.");
    } catch (err) {
      showBanner("error", err.message);
    } finally {
      setSavingId("");
    }
  };

  const handleSaveCmsForm = async (e) => {
    e.preventDefault();
    setSavingId("cms-form");
    try {
      const res = await fetch(`${API_BASE_URL}/admin/student-portal/cms`, {
        method: "PUT",
        credentials: "include",
        headers: getAuthHeaders(),
        body: JSON.stringify({ data: portalCms }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || "CMS save failed.");
      setPortalCms(mergeStudentCms(json.data || portalCms));
      showBanner("success", "Student Portal CMS saved.");
    } catch (err) {
      showBanner("error", err.message || "Failed to save CMS.");
    } finally {
      setSavingId("");
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-border/80 bg-card/90 p-6 shadow-xs sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
            Student Portal Management
          </h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Publish board exam results, update attendance & internal grades,
            post announcements or assignments, and edit Student Portal CMS
            labels.
          </p>
        </div>
        <Button
          asChild
          variant="outline"
          size="sm"
          className="rounded-full text-xs"
        >
          <Link href="/student" target="_blank">
            <span>Preview Student Portal</span>
            <ExternalLink className="ml-1.5 h-3.5 w-3.5" />
          </Link>
        </Button>
      </div>

      {banner.text && (
        <div
          className={`flex items-center gap-2 rounded-2xl border px-4 py-3 text-xs font-semibold ${
            banner.type === "error"
              ? "border-destructive/40 bg-destructive/10 text-destructive"
              : "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
          }`}
        >
          {banner.type === "error" ? (
            <AlertCircle className="h-4 w-4 shrink-0" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
          )}
          <span>{banner.text}</span>
        </div>
      )}

      {/* Sub-Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-border/70 pb-3">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition ${
                active
                  ? "bg-emerald-500 text-slate-950"
                  : "border border-border/80 bg-card/90 text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="flex items-center justify-center gap-2 py-20 text-xs text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin text-emerald-500" />
          <span>Loading Student Portal admin workspace...</span>
        </div>
      ) : activeTab === "board-exams" ? (
        <AdminBoardExamPanel
          catalog={catalog}
          availableSections={availableSections}
          onSaved={() => fetchOverview({ silent: true })}
          showBanner={showBanner}
        />
      ) : activeTab === "academics" ? (
        <div className="space-y-4">
          <div className="rounded-3xl border border-border/80 bg-card/90 p-4 shadow-xs sm:p-5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6 xl:grid-cols-7">
              <div className="relative lg:col-span-2">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search student, code, or subject..."
                  value={academicFilter.search}
                  onChange={(e) =>
                    setAcademicFilter((prev) => ({
                      ...prev,
                      search: e.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-border bg-background py-2 pr-3 pl-8 text-xs text-foreground focus:border-emerald-500 focus:outline-none"
                />
              </div>
              <select
                value={academicFilter.department}
                onChange={(e) =>
                  setAcademicFilter((prev) => ({
                    ...prev,
                    department: e.target.value,
                    programme: "",
                    semester: "",
                    section: "",
                  }))
                }
                className="rounded-xl border border-border bg-background px-3 py-2 text-xs"
              >
                <option value="">All Departments</option>
                {academicDepartments.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
              <select
                value={academicFilter.programme}
                onChange={(e) =>
                  setAcademicFilter((prev) => ({
                    ...prev,
                    programme: e.target.value,
                    semester: "",
                    section: "",
                    subject: "",
                  }))
                }
                className="rounded-xl border border-border bg-background px-3 py-2 text-xs"
              >
                <option value="">All Programmes</option>
                {academicProgrammes.map((prog) => (
                  <option key={prog} value={prog}>
                    {prog}
                  </option>
                ))}
              </select>
              <select
                value={academicFilter.semester}
                onChange={(e) =>
                  setAcademicFilter((prev) => ({
                    ...prev,
                    semester: e.target.value,
                    section: "",
                    subject: "",
                  }))
                }
                className="rounded-xl border border-border bg-background px-3 py-2 text-xs"
              >
                <option value="">All Semesters</option>
                {academicSemesters.map((sem) => (
                  <option key={sem} value={sem}>
                    {sem}
                  </option>
                ))}
              </select>
              <select
                value={academicFilter.section}
                onChange={(e) =>
                  setAcademicFilter((prev) => ({
                    ...prev,
                    section: e.target.value,
                    subject: "",
                  }))
                }
                className="rounded-xl border border-border bg-background px-3 py-2 text-xs"
              >
                <option value="">All Sections</option>
                {academicSections.map((sec) => (
                  <option key={sec} value={sec}>
                    {sec}
                  </option>
                ))}
              </select>
              <select
                value={academicFilter.subject}
                onChange={(e) =>
                  setAcademicFilter((prev) => ({
                    ...prev,
                    subject: e.target.value,
                  }))
                }
                className="rounded-xl border border-border bg-background px-3 py-2 text-xs"
              >
                <option value="">All Subjects</option>
                {academicSubjects.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
              <span>
                Showing {filteredRecords.length} of {records.length} record
                {records.length === 1 ? "" : "s"}
              </span>
              {hasAcademicFilter && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    setAcademicFilter({
                      department: "",
                      programme: "",
                      semester: "",
                      section: "",
                      subject: "",
                      search: "",
                    })
                  }
                  className="h-7 rounded-full px-3 text-[11px] font-bold"
                >
                  <RotateCcw className="mr-1 h-3 w-3" />
                  <span>Clear Filters</span>
                </Button>
              )}
            </div>
          </div>

          <div className="overflow-hidden rounded-3xl border border-border/80 bg-card/90 shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-border/70 bg-background/60 text-[11px] font-bold tracking-wider text-muted-foreground uppercase">
                  <tr>
                    <th className="px-4 py-3.5">Student & Subject</th>
                    <th className="px-4 py-3.5">Attended / Total</th>
                    <th className="px-4 py-3.5">Internal (100)</th>
                    <th className="px-4 py-3.5">Practical (100)</th>
                    <th className="px-4 py-3.5">Grade</th>
                    <th className="px-4 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {filteredRecords.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-4 py-10 text-center text-xs text-muted-foreground"
                      >
                        {records.length === 0
                          ? portalCms.academics.emptyMessage
                          : "No attendance or grade records match the selected filters."}
                      </td>
                    </tr>
                  ) : (
                    filteredRecords.map((rec) => {
                  const d = academicDrafts[rec._id] || {};
                  return (
                    <tr key={rec._id}>
                      <td className="px-4 py-3">
                        <p className="flex flex-wrap items-center gap-1.5 font-bold text-foreground">
                          <span>{rec.studentId?.name || "Deleted account"}</span>
                          {!rec.studentId && (
                            <span className="rounded-full bg-destructive/15 px-2 py-0.5 text-[10px] font-bold text-destructive">
                              Deleted student account
                            </span>
                          )}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {rec.courseCode} • {rec.courseTitle}
                        </p>
                        <p className="text-[10px] text-muted-foreground/80">
                          {[recordMeta(rec).department, recordMeta(rec).programme, recordMeta(rec).semester, recordMeta(rec).section]
                            .filter(Boolean)
                            .join(" • ")}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <input
                            type="number"
                            value={d.attendedClasses ?? 0}
                            onChange={(e) =>
                              setAcademicDrafts((prev) => ({
                                ...prev,
                                [rec._id]: {
                                  ...prev[rec._id],
                                  attendedClasses: e.target.value,
                                },
                              }))
                            }
                            className="w-16 rounded-lg border border-border bg-background px-2 py-1 font-mono text-xs"
                          />
                          <span>/</span>
                          <input
                            type="number"
                            value={d.totalClasses ?? 0}
                            onChange={(e) =>
                              setAcademicDrafts((prev) => ({
                                ...prev,
                                [rec._id]: {
                                  ...prev[rec._id],
                                  totalClasses: e.target.value,
                                },
                              }))
                            }
                            className="w-16 rounded-lg border border-border bg-background px-2 py-1 font-mono text-xs"
                          />
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="number"
                          value={d.internalMarks ?? 0}
                          onChange={(e) =>
                            setAcademicDrafts((prev) => ({
                              ...prev,
                              [rec._id]: {
                                ...prev[rec._id],
                                internalMarks: e.target.value,
                              },
                            }))
                          }
                          className="w-20 rounded-lg border border-border bg-background px-2 py-1 font-mono text-xs"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="number"
                          value={d.practicalMarks ?? 0}
                          onChange={(e) =>
                            setAcademicDrafts((prev) => ({
                              ...prev,
                              [rec._id]: {
                                ...prev[rec._id],
                                practicalMarks: e.target.value,
                                hasPractical: Number(e.target.value) > 0,
                              },
                            }))
                          }
                          className="w-20 rounded-lg border border-border bg-background px-2 py-1 font-mono text-xs"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="text"
                          value={d.letterGrade || ""}
                          onChange={(e) =>
                            setAcademicDrafts((prev) => ({
                              ...prev,
                              [rec._id]: {
                                ...prev[rec._id],
                                letterGrade: e.target.value,
                              },
                            }))
                          }
                          className="w-16 rounded-lg border border-border bg-background px-2 py-1 font-mono text-xs"
                        />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          type="button"
                          size="sm"
                          disabled={savingId === rec._id}
                          onClick={() => handleSaveAcademic(rec._id)}
                          className="rounded-lg bg-emerald-500 text-xs font-bold text-slate-950 hover:bg-emerald-400"
                        >
                          <Save className="mr-1 h-3.5 w-3.5" />
                          <span>Save</span>
                        </Button>
                      </td>
                    </tr>
                  );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : activeTab === "announcements" ? (
        <div className="space-y-6">
          <form
            onSubmit={handleCreateAnnouncement}
            className="grid grid-cols-1 gap-3 rounded-3xl border border-border/80 bg-card/90 p-5 sm:grid-cols-2 lg:grid-cols-4"
          >
            <input
              required
              placeholder="Announcement title"
              value={newAnn.title}
              onChange={(e) => setNewAnn({ ...newAnn, title: e.target.value })}
              className="rounded-xl border border-border bg-background px-3 py-2 text-xs sm:col-span-2"
            />
            <select
              value={newAnn.category}
              onChange={(e) =>
                setNewAnn({ ...newAnn, category: e.target.value })
              }
              className="rounded-xl border border-border bg-background px-3 py-2 text-xs"
            >
              <option value="Exam Form">Exam Form</option>
              <option value="Event Registration">Event Registration</option>
              <option value="Academic Notice">Academic Notice</option>
              <option value="Scholarship">Scholarship</option>
            </select>
            <input
              type="date"
              value={newAnn.deadlineDate}
              onChange={(e) =>
                setNewAnn({ ...newAnn, deadlineDate: e.target.value })
              }
              className="rounded-xl border border-border bg-background px-3 py-2 text-xs"
            />
            <select
              value={newAnn.targetFaculty}
              onChange={(e) =>
                setNewAnn({
                  ...newAnn,
                  targetFaculty: e.target.value,
                  targetProgramme: "All",
                  targetSemester: "All",
                })
              }
              className="rounded-xl border border-border bg-background px-3 py-2 text-xs"
            >
              <option value="All">All Departments</option>
              {adminDepartments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
            <select
              value={newAnn.targetProgramme}
              onChange={(e) =>
                setNewAnn({ ...newAnn, targetProgramme: e.target.value })
              }
              className="rounded-xl border border-border bg-background px-3 py-2 text-xs"
            >
              <option value="All">All Programmes</option>
              {annProgrammes.map((programme) => (
                <option key={programme.id || programme.title} value={programme.title}>
                  {programme.title}
                </option>
              ))}
            </select>
            <select
              value={newAnn.targetSemester}
              onChange={(e) =>
                setNewAnn({ ...newAnn, targetSemester: e.target.value })
              }
              className="rounded-xl border border-border bg-background px-3 py-2 text-xs"
            >
              <option value="All">All Semesters</option>
              {annSemesterOptions.map((sem) => (
                <option key={sem} value={sem}>
                  {sem}
                </option>
              ))}
            </select>
            <select
              value={newAnn.targetSection}
              onChange={(e) =>
                setNewAnn({ ...newAnn, targetSection: e.target.value })
              }
              className="rounded-xl border border-border bg-background px-3 py-2 text-xs"
            >
              <option value="All">All Sections</option>
              {availableSections.map((sec) => (
                <option key={sec} value={sec}>
                  {sec}
                </option>
              ))}
            </select>
            <textarea
              required
              rows={2}
              placeholder="Summary / instructions..."
              value={newAnn.summary}
              onChange={(e) =>
                setNewAnn({ ...newAnn, summary: e.target.value })
              }
              className="rounded-xl border border-border bg-background px-3 py-2 text-xs sm:col-span-2 lg:col-span-4"
            />
            <div className="flex flex-col gap-1 rounded-xl border border-dashed border-border bg-background/60 p-2 text-xs sm:col-span-2 lg:col-span-3">
              <span className="text-[11px] font-semibold text-foreground">
                Attachment (optional): photo, PDF, or document
              </span>
              <input
                ref={newAnnFileInputRef}
                type="file"
                accept=".jpg,.jpeg,.png,.webp,.gif,.avif,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt"
                onChange={(e) => setNewAnnFile(e.target.files?.[0] || null)}
                className="max-w-full text-[11px] text-muted-foreground file:mr-2 file:cursor-pointer file:rounded-lg file:border-0 file:bg-emerald-500/15 file:px-2.5 file:py-1.5 file:text-[11px] file:font-bold file:text-emerald-700 dark:file:text-emerald-300"
              />
            </div>
            <Button
              type="submit"
              disabled={savingId === "new-ann"}
              className="rounded-xl bg-emerald-500 text-xs font-bold text-slate-950 hover:bg-emerald-400"
            >
              <Plus className="mr-1.5 h-3.5 w-3.5" />
              <span>Publish Notice</span>
            </Button>
          </form>

          <div className="space-y-3">
            {announcements.map((ann) => (
              <div
                key={ann._id}
                className="flex items-start justify-between gap-4 rounded-2xl border border-border/80 bg-card/90 p-4"
              >
                <div>
                  <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-bold text-amber-600">
                    {ann.category}
                  </span>
                  <p className="mt-1 text-sm font-bold text-foreground">
                    {ann.title}
                  </p>
                  <p className="text-xs text-muted-foreground">{ann.summary}</p>
                  {ann.attachmentUrl && (
                    <a
                      href={ann.attachmentUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 hover:underline dark:text-emerald-400"
                    >
                      <span>{ann.attachmentName || "View attachment"}</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDeleteAnnouncement(ann._id)}
                  className="text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      ) : activeTab === "assignments" ? (
        <div className="space-y-6">
          <form
            onSubmit={handleCreateAssignment}
            className="grid grid-cols-1 gap-3 rounded-3xl border border-border/80 bg-card/90 p-5 sm:grid-cols-2 lg:grid-cols-4"
          >
            <input
              required
              placeholder="Assignment title"
              value={newAssign.title}
              onChange={(e) =>
                setNewAssign({ ...newAssign, title: e.target.value })
              }
              className="rounded-xl border border-border bg-background px-3 py-2 text-xs sm:col-span-2"
            />
            <select
              value={newAssign.department}
              onChange={(e) =>
                setNewAssign({
                  ...newAssign,
                  department: e.target.value,
                  programme: "",
                  semester: "",
                  subjectCode: "",
                  courseCode: "",
                  courseTitle: "",
                })
              }
              className="rounded-xl border border-border bg-background px-3 py-2 text-xs"
            >
              <option value="">All Departments</option>
              {adminDepartments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
            <select
              required
              value={newAssign.programme}
              onChange={(e) =>
                setNewAssign({
                  ...newAssign,
                  programme: e.target.value,
                  semester: "",
                  subjectCode: "",
                  courseCode: "",
                  courseTitle: "",
                })
              }
              className="rounded-xl border border-border bg-background px-3 py-2 text-xs"
            >
              <option value="">Select Programme...</option>
              {assignFormProgrammes.map((programme) => (
                <option key={programme.id || programme.title} value={programme.title}>
                  {programme.title}
                </option>
              ))}
            </select>
            <select
              required
              value={newAssign.semester}
              disabled={!assignFormProgramme}
              onChange={(e) =>
                setNewAssign({
                  ...newAssign,
                  semester: e.target.value,
                  subjectCode: "",
                  courseCode: "",
                  courseTitle: "",
                })
              }
              className="rounded-xl border border-border bg-background px-3 py-2 text-xs disabled:opacity-50"
            >
              <option value="">Select Semester...</option>
              {assignFormSemesters.map((term) => (
                <option key={term.semester} value={term.semester}>
                  {term.semester}
                </option>
              ))}
            </select>
            <select
              required
              value={newAssign.subjectCode}
              disabled={!newAssign.semester}
              onChange={(e) => {
                const subject = assignFormSubjects.find(
                  (s) => s.code === e.target.value,
                );
                setNewAssign({
                  ...newAssign,
                  subjectCode: e.target.value,
                  courseCode: subject?.code || e.target.value,
                  courseTitle: subject?.title || "",
                });
              }}
              className="rounded-xl border border-border bg-background px-3 py-2 text-xs disabled:opacity-50"
            >
              <option value="">Select Subject...</option>
              {assignFormSubjects.map((subject) => (
                <option key={subject.code} value={subject.code}>
                  {subject.code} — {subject.title}
                </option>
              ))}
            </select>
            <select
              value={newAssign.section}
              onChange={(e) =>
                setNewAssign({ ...newAssign, section: e.target.value })
              }
              className="rounded-xl border border-border bg-background px-3 py-2 text-xs"
            >
              <option value="">All Sections</option>
              {availableSections.map((sec) => (
                <option key={sec} value={sec}>
                  {sec}
                </option>
              ))}
            </select>
            <input
              required
              type="date"
              value={newAssign.dueDate}
              onChange={(e) =>
                setNewAssign({ ...newAssign, dueDate: e.target.value })
              }
              className="rounded-xl border border-border bg-background px-3 py-2 text-xs"
            />
            <textarea
              required
              rows={2}
              placeholder="Assignment instructions..."
              value={newAssign.description}
              onChange={(e) =>
                setNewAssign({ ...newAssign, description: e.target.value })
              }
              className="rounded-xl border border-border bg-background px-3 py-2 text-xs sm:col-span-2 lg:col-span-4"
            />
            <Button
              type="submit"
              disabled={savingId === "new-assign"}
              className="rounded-xl bg-emerald-500 text-xs font-bold text-slate-950 hover:bg-emerald-400"
            >
              <Plus className="mr-1.5 h-3.5 w-3.5" />
              <span>Create Assignment</span>
            </Button>
          </form>

          <div className="space-y-3">
            {assignments.map((item) => (
              <div
                key={item._id}
                className="flex items-start justify-between gap-4 rounded-2xl border border-border/80 bg-card/90 p-4"
              >
                <div>
                  <span className="font-mono text-[11px] font-bold text-emerald-600">
                    {item.courseCode} • {item.faculty} • {item.semester}
                  </span>
                  <p className="mt-1 text-sm font-bold text-foreground">
                    {item.title}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {item.description}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDeleteAssignment(item._id)}
                  className="text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      ) : activeTab === "semester-promotion" ? (
        <div className="space-y-6">
          <div className="rounded-3xl border border-border/80 bg-card/90 p-5 shadow-xs sm:p-6">
            <h2 className="flex items-center gap-2 text-sm font-extrabold text-foreground">
              <GraduationCap className="h-4 w-4 text-emerald-500" />
              <span>Promote a Classroom to a New Semester</span>
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Choose the student group by department, programme, current
              semester, and section. All matching students move to the new
              semester at once. Their past attendance and grade records stay
              unchanged.
            </p>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
              <div className="space-y-1">
                <label className="block text-[11px] font-bold tracking-wide text-muted-foreground uppercase">
                  Department
                </label>
                <select
                  value={promo.department}
                  onChange={(e) =>
                    setPromo({
                      ...promo,
                      department: e.target.value,
                      programme: "",
                      semester: "",
                      section: "",
                      targetSemester: "",
                    })
                  }
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs"
                >
                  <option value="">All Departments</option>
                  {promoDepartments.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-bold tracking-wide text-muted-foreground uppercase">
                  Programme
                </label>
                <select
                  value={promo.programme}
                  onChange={(e) =>
                    setPromo({
                      ...promo,
                      programme: e.target.value,
                      semester: "",
                      section: "",
                      targetSemester: "",
                    })
                  }
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs"
                >
                  <option value="">All Programmes</option>
                  {promoProgrammes.map((prog) => (
                    <option key={prog} value={prog}>
                      {prog}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-bold tracking-wide text-muted-foreground uppercase">
                  Current Semester
                </label>
                <select
                  value={promo.semester}
                  onChange={(e) =>
                    setPromo({
                      ...promo,
                      semester: e.target.value,
                      section: "",
                      targetSemester: "",
                    })
                  }
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs"
                >
                  <option value="">Select Semester...</option>
                  {promoCurrentSemesters.map((sem) => (
                    <option key={sem} value={sem}>
                      {sem}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-bold tracking-wide text-muted-foreground uppercase">
                  Section
                </label>
                <select
                  value={promo.section}
                  onChange={(e) =>
                    setPromo({ ...promo, section: e.target.value })
                  }
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs"
                >
                  <option value="">All Sections</option>
                  {promoSections.map((sec) => (
                    <option key={sec} value={sec}>
                      {sec}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-bold tracking-wide text-muted-foreground uppercase">
                  New Semester
                </label>
                <select
                  value={promo.targetSemester}
                  disabled={!promo.semester}
                  onChange={(e) =>
                    setPromo({ ...promo, targetSemester: e.target.value })
                  }
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs disabled:opacity-50"
                >
                  <option value="">Select New Semester...</option>
                  {promoTargetOptions
                    .filter((sem) => sem !== promo.semester)
                    .map((sem) => (
                      <option key={sem} value={sem}>
                        {sem}
                      </option>
                    ))}
                </select>
              </div>
            </div>

            {promo.semester && (
              <div className="mt-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-foreground">
                    <Users className="h-4 w-4 text-emerald-500" />
                    <span>
                      {promoMatchedStudents.length} matching student
                      {promoMatchedStudents.length === 1 ? "" : "s"}
                    </span>
                  </span>
                  <Button
                    type="button"
                    disabled={
                      savingId === "semester-promotion" ||
                      !promo.targetSemester ||
                      promoMatchedStudents.length === 0
                    }
                    onClick={handlePromoteSemester}
                    className="rounded-full bg-emerald-500 text-xs font-bold text-slate-950 hover:bg-emerald-400"
                  >
                    {savingId === "semester-promotion" ? (
                      <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <GraduationCap className="mr-1.5 h-3.5 w-3.5" />
                    )}
                    <span>
                      {promo.targetSemester
                        ? `Move to ${promo.targetSemester}`
                        : "Move to New Semester"}
                    </span>
                  </Button>
                </div>

                {promoMatchedStudents.length === 0 ? (
                  <p className="rounded-xl border border-border/70 bg-background/60 px-4 py-3 text-xs text-muted-foreground">
                    No students match this group.
                  </p>
                ) : (
                  <div className="max-h-72 overflow-auto rounded-2xl border border-border/70">
                    <table className="w-full text-left text-xs">
                      <thead className="sticky top-0 border-b border-border/70 bg-background/95 text-[11px] font-bold tracking-wider text-muted-foreground uppercase">
                        <tr>
                          <th className="px-4 py-2.5">Student</th>
                          <th className="px-4 py-2.5">Email</th>
                          <th className="px-4 py-2.5">Registration</th>
                          <th className="px-4 py-2.5">Section</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/60">
                        {promoMatchedStudents.map((st) => (
                          <tr key={st._id}>
                            <td className="px-4 py-2 font-semibold text-foreground">
                              {st.name || "Student"}
                            </td>
                            <td className="px-4 py-2 text-muted-foreground">
                              {st.email || "—"}
                            </td>
                            <td className="px-4 py-2 font-mono text-muted-foreground">
                              {st.registrationCode || "—"}
                            </td>
                            <td className="px-4 py-2 text-muted-foreground">
                              {st.section || "—"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Structured CMS Form Inputs */}
          <form
            onSubmit={handleSaveCmsForm}
            className="space-y-6 lg:col-span-2"
          >
            {/* Header & Branding */}
            <div className="space-y-4 rounded-3xl border border-border/80 bg-card/90 p-5 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-extrabold text-foreground">
                  Branding & Sidebar Labels
                </h2>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setPortalCms(DEFAULT_STUDENT_PORTAL_CMS);
                    showBanner(
                      "success",
                      "Defaults loaded. Click Save to apply.",
                    );
                  }}
                  className="h-7 rounded-full text-[11px]"
                >
                  <RotateCcw className="mr-1 h-3 w-3" />
                  <span>Reset Defaults</span>
                </Button>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <Field
                  label="Brand Title"
                  value={portalCms.brandTitle}
                  onChange={(v) => updateCmsTop("brandTitle", v)}
                />
                <Field
                  label="Brand Accent"
                  value={portalCms.brandAccent}
                  onChange={(v) => updateCmsTop("brandAccent", v)}
                />
                <Field
                  label="Brand Subtitle"
                  value={portalCms.brandSubtitle}
                  onChange={(v) => updateCmsTop("brandSubtitle", v)}
                />
                <Field
                  label="Nav Section Title"
                  value={portalCms.navSectionTitle}
                  onChange={(v) => updateCmsTop("navSectionTitle", v)}
                />
                <Field
                  label="Public Site Label"
                  value={portalCms.publicSiteLabel}
                  onChange={(v) => updateCmsTop("publicSiteLabel", v)}
                />
                <Field
                  label="Catalog Button Label"
                  value={portalCms.catalogButtonLabel}
                  onChange={(v) => updateCmsTop("catalogButtonLabel", v)}
                />
              </div>

              <Field
                label="Header Subtitle"
                value={portalCms.headerSubtitle}
                onChange={(v) => updateCmsTop("headerSubtitle", v)}
              />

              <div className="space-y-2 border-t border-border/60 pt-3">
                <p className="text-[11px] font-bold tracking-wide text-muted-foreground uppercase">
                  Sidebar Navigation Links
                </p>
                <div className="space-y-2">
                  {portalCms.navItems.map((item, idx) => (
                    <div
                      key={item.href || idx}
                      className="grid grid-cols-1 gap-2 rounded-2xl border border-border/60 bg-background/60 p-3 sm:grid-cols-3"
                    >
                      <Field
                        label="Label"
                        value={item.label}
                        onChange={(v) => updateNavItem(idx, "label", v)}
                      />
                      <Field
                        label="Route (href)"
                        value={item.href}
                        onChange={(v) => updateNavItem(idx, "href", v)}
                      />
                      <Field
                        label="Icon Name"
                        value={item.icon}
                        onChange={(v) => updateNavItem(idx, "icon", v)}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Dashboard Labels */}
            <div className="space-y-4 rounded-3xl border border-border/80 bg-card/90 p-5 shadow-xs">
              <h2 className="text-sm font-extrabold text-foreground">
                Dashboard Overview Labels
              </h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Field
                  label="Welcome Prefix"
                  value={portalCms.dashboard.welcomePrefix}
                  onChange={(v) =>
                    updateCmsSection("dashboard", "welcomePrefix", v)
                  }
                />
                <Field
                  label="Department Prefix"
                  value={portalCms.dashboard.departmentPrefix}
                  onChange={(v) =>
                    updateCmsSection("dashboard", "departmentPrefix", v)
                  }
                />
                <Field
                  label="Enrolled Badge"
                  value={portalCms.dashboard.enrolledBadge}
                  onChange={(v) =>
                    updateCmsSection("dashboard", "enrolledBadge", v)
                  }
                />
                <Field
                  label="Curriculum Heading"
                  value={portalCms.dashboard.curriculumHeading}
                  onChange={(v) =>
                    updateCmsSection("dashboard", "curriculumHeading", v)
                  }
                />
              </div>
              <Field
                label="Enrollment Lock Notice"
                value={portalCms.dashboard.lockNotice}
                onChange={(v) => updateCmsSection("dashboard", "lockNotice", v)}
              />
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <Field
                  label="Programmes KPI"
                  value={portalCms.dashboard.kpiLabels.programmes}
                  onChange={(v) =>
                    updateCmsDeep("dashboard", "kpiLabels", "programmes", v)
                  }
                />
                <Field
                  label="Assignments KPI"
                  value={portalCms.dashboard.kpiLabels.assignments}
                  onChange={(v) =>
                    updateCmsDeep("dashboard", "kpiLabels", "assignments", v)
                  }
                />
                <Field
                  label="Notices KPI"
                  value={portalCms.dashboard.kpiLabels.notices}
                  onChange={(v) =>
                    updateCmsDeep("dashboard", "kpiLabels", "notices", v)
                  }
                />
                <Field
                  label="Attendance KPI"
                  value={portalCms.dashboard.kpiLabels.attendance}
                  onChange={(v) =>
                    updateCmsDeep("dashboard", "kpiLabels", "attendance", v)
                  }
                />
              </div>
            </div>

            {/* Academics Labels */}
            <div className="space-y-4 rounded-3xl border border-border/80 bg-card/90 p-5 shadow-xs">
              <h2 className="text-sm font-extrabold text-foreground">
                Attendance & Internal Grades Page
              </h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <Field
                  label="Badge"
                  value={portalCms.academics.badge}
                  onChange={(v) => updateCmsSection("academics", "badge", v)}
                />
                <Field
                  label="Page Title"
                  value={portalCms.academics.title}
                  onChange={(v) => updateCmsSection("academics", "title", v)}
                />
                <Field
                  label="Attendance Threshold (%)"
                  type="number"
                  value={portalCms.academics.attendanceThreshold}
                  onChange={(v) =>
                    updateCmsSection("academics", "attendanceThreshold", v)
                  }
                />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <Field
                  label="Attendance Tab"
                  value={portalCms.academics.tabs.attendance}
                  onChange={(v) =>
                    updateCmsDeep("academics", "tabs", "attendance", v)
                  }
                />
                <Field
                  label="Practical Tab"
                  value={portalCms.academics.tabs.practical}
                  onChange={(v) =>
                    updateCmsDeep("academics", "tabs", "practical", v)
                  }
                />
                <Field
                  label="Internal Tab"
                  value={portalCms.academics.tabs.internal}
                  onChange={(v) =>
                    updateCmsDeep("academics", "tabs", "internal", v)
                  }
                />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <Field
                  label="Attendance Summary Label"
                  value={portalCms.academics.summaryLabels.attendance}
                  onChange={(v) =>
                    updateCmsDeep("academics", "summaryLabels", "attendance", v)
                  }
                />
                <Field
                  label="Internal Summary Label"
                  value={portalCms.academics.summaryLabels.internal}
                  onChange={(v) =>
                    updateCmsDeep("academics", "summaryLabels", "internal", v)
                  }
                />
                <Field
                  label="Credits Summary Label"
                  value={portalCms.academics.summaryLabels.credits}
                  onChange={(v) =>
                    updateCmsDeep("academics", "summaryLabels", "credits", v)
                  }
                />
                <Field
                  label="Forwarded Badge"
                  value={portalCms.academics.summaryLabels.forwardedBadge}
                  onChange={(v) =>
                    updateCmsDeep(
                      "academics",
                      "summaryLabels",
                      "forwardedBadge",
                      v,
                    )
                  }
                />
                <Field
                  label="Eligible Label"
                  value={portalCms.academics.summaryLabels.eligibleLabel}
                  onChange={(v) =>
                    updateCmsDeep(
                      "academics",
                      "summaryLabels",
                      "eligibleLabel",
                      v,
                    )
                  }
                />
                <Field
                  label="Low Attendance Label"
                  value={portalCms.academics.summaryLabels.lowAttendanceLabel}
                  onChange={(v) =>
                    updateCmsDeep(
                      "academics",
                      "summaryLabels",
                      "lowAttendanceLabel",
                      v,
                    )
                  }
                />
              </div>
              <Field
                label="Empty State Message"
                value={portalCms.academics.emptyMessage}
                onChange={(v) =>
                  updateCmsSection("academics", "emptyMessage", v)
                }
              />
            </div>

            {/* Board Exams, Assignments & Announcements */}
            <div className="space-y-4 rounded-3xl border border-border/80 bg-card/90 p-5 shadow-xs">
              <h2 className="text-sm font-extrabold text-foreground">
                Board Exams Page Labels
              </h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <Field
                  label="Badge"
                  value={portalCms.boardExams.badge}
                  onChange={(v) => updateCmsSection("boardExams", "badge", v)}
                />
                <Field
                  label="Title"
                  value={portalCms.boardExams.title}
                  onChange={(v) => updateCmsSection("boardExams", "title", v)}
                />
                <Field
                  label="Published Label"
                  value={portalCms.boardExams.publishedLabel}
                  onChange={(v) =>
                    updateCmsSection("boardExams", "publishedLabel", v)
                  }
                />
                <Field
                  label="Pending Label"
                  value={portalCms.boardExams.pendingLabel}
                  onChange={(v) =>
                    updateCmsSection("boardExams", "pendingLabel", v)
                  }
                />
              </div>
              <Field
                label="Subtitle Prefix"
                value={portalCms.boardExams.subtitlePrefix}
                onChange={(v) =>
                  updateCmsSection("boardExams", "subtitlePrefix", v)
                }
              />
              <Field
                label="Empty Message"
                value={portalCms.boardExams.emptyMessage}
                onChange={(v) =>
                  updateCmsSection("boardExams", "emptyMessage", v)
                }
              />
            </div>

            <div className="space-y-4 rounded-3xl border border-border/80 bg-card/90 p-5 shadow-xs">
              <h2 className="text-sm font-extrabold text-foreground">
                Assignments Page Labels
              </h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <Field
                  label="Page Title"
                  value={portalCms.assignments.title}
                  onChange={(v) => updateCmsSection("assignments", "title", v)}
                />
                <Field
                  label="Submit Button"
                  value={portalCms.assignments.submitLabel}
                  onChange={(v) =>
                    updateCmsSection("assignments", "submitLabel", v)
                  }
                />
                <Field
                  label="Resubmit Button"
                  value={portalCms.assignments.resubmitLabel}
                  onChange={(v) =>
                    updateCmsSection("assignments", "resubmitLabel", v)
                  }
                />
                <Field
                  label="Unsubmit Button"
                  value={portalCms.assignments.unsubmitLabel}
                  onChange={(v) =>
                    updateCmsSection("assignments", "unsubmitLabel", v)
                  }
                />
                <Field
                  label="Uploading Label"
                  value={portalCms.assignments.uploadingLabel}
                  onChange={(v) =>
                    updateCmsSection("assignments", "uploadingLabel", v)
                  }
                />
                <Field
                  label="Empty Message Prefix"
                  value={portalCms.assignments.emptyMessagePrefix}
                  onChange={(v) =>
                    updateCmsSection("assignments", "emptyMessagePrefix", v)
                  }
                />
              </div>
              <Field
                label="Locked After Grading Notice"
                multiline
                value={portalCms.assignments.lockedNotice}
                onChange={(v) =>
                  updateCmsSection("assignments", "lockedNotice", v)
                }
              />
            </div>

            <div className="space-y-4 rounded-3xl border border-border/80 bg-card/90 p-5 shadow-xs">
              <h2 className="text-sm font-extrabold text-foreground">
                Announcements Page Labels
              </h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Field
                  label="Badge"
                  value={portalCms.announcements.badge}
                  onChange={(v) =>
                    updateCmsSection("announcements", "badge", v)
                  }
                />
                <Field
                  label="Page Title"
                  value={portalCms.announcements.title}
                  onChange={(v) =>
                    updateCmsSection("announcements", "title", v)
                  }
                />
                <Field
                  label="Pinned Badge Label"
                  value={portalCms.announcements.pinnedLabel}
                  onChange={(v) =>
                    updateCmsSection("announcements", "pinnedLabel", v)
                  }
                />
                <Field
                  label="Default CTA Label"
                  value={portalCms.announcements.defaultCtaLabel}
                  onChange={(v) =>
                    updateCmsSection("announcements", "defaultCtaLabel", v)
                  }
                />
              </div>
              <Field
                label="Subtitle Prefix"
                value={portalCms.announcements.subtitlePrefix}
                onChange={(v) =>
                  updateCmsSection("announcements", "subtitlePrefix", v)
                }
              />
              <Field
                label="Empty Message"
                value={portalCms.announcements.emptyMessage}
                onChange={(v) =>
                  updateCmsSection("announcements", "emptyMessage", v)
                }
              />
            </div>

            <Button
              type="submit"
              disabled={savingId === "cms-form"}
              className="rounded-xl bg-emerald-500 px-6 text-xs font-bold text-slate-950 hover:bg-emerald-400"
            >
              <Save className="mr-1.5 h-3.5 w-3.5" />
              <span>
                {savingId === "cms-form"
                  ? "Saving..."
                  : "Save Student Portal CMS"}
              </span>
            </Button>
          </form>

          {/* Synced CMS Courses Sidebar */}
          <div className="space-y-3 self-start rounded-3xl border border-border/80 bg-card/90 p-5 shadow-xs">
            <h2 className="text-sm font-extrabold text-foreground">
              Synced CMS Courses ({courses.length})
            </h2>
            <div className="max-h-[560px] space-y-2.5 overflow-y-auto pr-1">
              {courses.map((c, idx) => (
                <div
                  key={c.id || idx}
                  className="rounded-2xl border border-border/70 bg-background/70 p-3.5"
                >
                  <p className="text-xs font-bold text-foreground">
                    {c.title || c.name}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {c.department || c.school || c.faculty || "General"} •{" "}
                    {c.level || "Programme"}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
