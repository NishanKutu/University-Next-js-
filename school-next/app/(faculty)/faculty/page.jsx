"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useFacultyPortal } from "@/lib/useFacultyPortal";
import { logoutSession } from "@/lib/authSession";
import {
  getDepartments,
  getProgrammes,
  getSemesters,
  getSubjects,
  getSemesterOptions,
  normalizeKey,
} from "@/lib/academicCascade";
import FacultyAcademicsPanel from "@/components/faculty/FacultyAcademicsPanel";
import { uploadAnnouncementAttachment } from "@/lib/uploadAnnouncementAttachment";
import { Button } from "@/components/ui/button";
import {
  Building2,
  Users,
  FileText,
  Bell,
  BarChart3,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Plus,
  Pencil,
  Trash2,
  ExternalLink,
  Award,
  Clock,
  Pin,
  Hash,
  LogOut,
  X,
} from "lucide-react";

const DEFAULT_SECTIONS = ["Section A", "Section B", "Section C", "Section D"];

const EMPTY_ASSIGN_FORM = {
  title: "",
  programme: "",
  semester: "",
  section: "",
  subjectCode: "",
  courseCode: "",
  courseTitle: "",
  dueDate: "",
  maxMarks: 100,
  description: "",
};

const EMPTY_ANN_FORM = {
  title: "",
  summary: "",
  category: "Academic Notice",
  targetProgramme: "All",
  targetSemester: "All",
  targetSection: "All",
  deadlineDate: "",
  pinned: false,
  attachmentUrl: "",
  attachmentPublicId: "",
  attachmentName: "",
  attachmentType: "",
};

export default function FacultyDashboardPage() {
  const router = useRouter();
  const {
    data,
    loading,
    error,
    createAssignment,
    updateAssignment,
    deleteAssignment,
    gradeSubmission,
    createAnnouncement,
    updateAnnouncement,
    deleteAnnouncement,
    refetch,
  } = useFacultyPortal();

  const [activeTab, setActiveTab] = React.useState("assignments");
  const [banner, setBanner] = React.useState({ type: "", text: "" });
  const [busy, setBusy] = React.useState(false);

  // Edit mode trackers
  const [editingAssignmentId, setEditingAssignmentId] = React.useState(null);
  const [editingAnnouncementId, setEditingAnnouncementId] =
    React.useState(null);

  // Forms
  const [assignForm, setAssignForm] = React.useState(EMPTY_ASSIGN_FORM);
  const [gradeInputs, setGradeInputs] = React.useState({});
  const [annForm, setAnnForm] = React.useState(EMPTY_ANN_FORM);
  const [annFile, setAnnFile] = React.useState(null);
  const annFileInputRef = React.useRef(null);

  const showBanner = (type, text) => {
    setBanner({ type, text });
    setTimeout(() => setBanner({ type: "", text: "" }), 4500);
  };

  const handleLogout = async () => {
    await logoutSession();
    router.replace("/login");
    router.refresh();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 py-20 text-xs text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin text-emerald-500" />
        <span>Loading your faculty workspace...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-3xl border border-destructive/40 bg-destructive/10 p-6 text-xs text-destructive">
        {error}
      </div>
    );
  }

  const profile = data?.profile || {};
  const cms = data?.portalCms || {};
  const kpiLabels = cms.kpiLabels || {};
  const tabLabels = cms.tabs || {};
  const assignCms = cms.assignmentsSection || {};
  const acadCms = cms.academicsSection || {};
  const annCms = cms.announcementsSection || {};

  const stats = data?.stats || {};
  const students = data?.students || [];
  const assignments = data?.assignments || [];
  const announcements = data?.announcements || [];
  const academicRecords = data?.academicRecords || [];

  const catalog = data?.catalog || {};

  // Build unique Section dropdown options from Admin-configured list + existing records
  const configuredSections =
    Array.isArray(data?.availableSections) && data.availableSections.length > 0
      ? data.availableSections
      : DEFAULT_SECTIONS;
  const sectionSet = new Set(configuredSections);
  students.forEach((s) => {
    if (s.section && s.section.trim()) sectionSet.add(s.section.trim());
  });
  academicRecords.forEach((r) => {
    if (r.section && r.section.trim()) sectionSet.add(r.section.trim());
  });
  const sectionOptions = Array.from(sectionSet);

  // CMS cascade options for assignment & announcement forms.
  // Old faculty accounts can hold a department label that is not in the CMS.
  // In that case use the first CMS department so the dropdowns have options.
  const ownDepartment = String(profile.department || "").trim();
  const catalogDepartments = getDepartments(catalog);
  const formDepartment =
    catalogDepartments.find(
      (d) => normalizeKey(d) === normalizeKey(ownDepartment),
    ) ||
    catalogDepartments[0] ||
    ownDepartment;

  const assignProgrammes = getProgrammes(catalog, formDepartment);
  const assignProgramme =
    assignProgrammes.find(
      (p) => normalizeKey(p.title) === normalizeKey(assignForm.programme),
    ) || null;
  const assignSemesters = getSemesters(assignProgramme);
  const assignSubjects = getSubjects(assignProgramme, assignForm.semester);

  const annProgrammes = getProgrammes(catalog, formDepartment);
  const annSemesterOptions = getSemesterOptions(catalog, formDepartment);

  const tabs = [
    {
      id: "assignments",
      label: tabLabels.assignments || "Assignments & Grading",
      icon: FileText,
    },
    {
      id: "academics",
      label: tabLabels.academics || "Attendance & Marks",
      icon: BarChart3,
    },
    {
      id: "announcements",
      label: tabLabels.announcements || "Announcements",
      icon: Bell,
    },
  ];

  // Assignments handlers
  const handleStartEditAssignment = (item) => {
    setEditingAssignmentId(item._id);
    setAssignForm({
      title: item.title || "",
      programme: item.programme || "",
      semester: item.semester || "",
      section: item.section || "",
      subjectCode: item.subjectCode || item.courseCode || "",
      courseCode: item.courseCode || "",
      courseTitle: item.courseTitle || "",
      dueDate: item.dueDate
        ? new Date(item.dueDate).toISOString().slice(0, 10)
        : "",
      maxMarks: item.maxMarks ?? 100,
      description: item.description || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSaveAssignment = async (e) => {
    e.preventDefault();
    if (!assignForm.courseCode || !assignForm.courseTitle || !assignForm.semester) {
      showBanner(
        "error",
        "Select programme, semester, and subject from the CMS catalog.",
      );
      return;
    }
    setBusy(true);
    try {
      const payload = { ...assignForm, faculty: profile.department };
      const res = editingAssignmentId
        ? await updateAssignment(editingAssignmentId, payload)
        : await createAssignment(payload);
      setAssignForm(EMPTY_ASSIGN_FORM);
      setEditingAssignmentId(null);
      showBanner("success", res.message || "Assignment saved.");
    } catch (err) {
      showBanner("error", err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleGrade = async (subId) => {
    const entry = gradeInputs[subId] || {};
    setBusy(true);
    try {
      const res = await gradeSubmission(subId, {
        marksAwarded: entry.marksAwarded,
        feedback: entry.feedback || "",
      });
      showBanner("success", res.message || "Submission graded & locked.");
    } catch (err) {
      showBanner("error", err.message);
    } finally {
      setBusy(false);
    }
  };

  // Announcement handlers
  const handleStartEditAnnouncement = (ann) => {
    setEditingAnnouncementId(ann._id);
    setAnnForm({
      title: ann.title || "",
      summary: ann.summary || "",
      category: ann.category || "Academic Notice",
      targetProgramme: ann.targetProgramme || "All",
      targetSemester: ann.targetSemester || "All",
      targetSection: ann.targetSection || "All",
      deadlineDate: ann.deadlineDate
        ? new Date(ann.deadlineDate).toISOString().slice(0, 10)
        : "",
      pinned: Boolean(ann.pinned),
      attachmentUrl: ann.attachmentUrl || "",
      attachmentPublicId: ann.attachmentPublicId || "",
      attachmentName: ann.attachmentName || "",
      attachmentType: ann.attachmentType || "",
    });
    setAnnFile(null);
    if (annFileInputRef.current) annFileInputRef.current.value = "";
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSaveAnnouncement = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const uploaded = await uploadAnnouncementAttachment(annFile);
      const payload = {
        ...annForm,
        targetFaculty: profile.department,
        ...(uploaded || {}),
      };
      const res = editingAnnouncementId
        ? await updateAnnouncement(editingAnnouncementId, payload)
        : await createAnnouncement(payload);
      setAnnForm(EMPTY_ANN_FORM);
      setAnnFile(null);
      if (annFileInputRef.current) annFileInputRef.current.value = "";
      setEditingAnnouncementId(null);
      showBanner("success", res.message || "Announcement saved.");
    } catch (err) {
      showBanner("error", err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Header Banner with Logout */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-border/80 bg-card/90 p-6 shadow-xs lg:flex-row lg:items-center">
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-3 py-0.5 text-[11px] font-bold tracking-wider text-emerald-600 uppercase dark:text-emerald-400">
              <Building2 className="h-3 w-3" />
              <span>
                {cms.departmentPrefix || "Department of"} {profile.department}
              </span>
            </span>
            {profile.registrationCode && (
              <span className="inline-flex items-center gap-1 rounded-full border border-border/80 bg-background/80 px-3 py-0.5 font-mono text-[11px] font-bold text-foreground">
                <Hash className="h-3 w-3 text-amber-500" />
                <span>
                  {cms.staffIdLabel || "Staff ID:"} {profile.registrationCode}
                </span>
              </span>
            )}
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
            {cms.portalTitlePrefix || "Faculty Portal —"} {profile.name}
          </h1>
          <p className="mt-1 text-xs text-muted-foreground">
            {cms.headerSubtitle ||
              "Post & edit assignments, grade student PDFs (locking edits), record attendance & marks, and publish department notices."}
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleLogout}
          className="self-start rounded-full border-destructive/40 text-xs font-bold text-destructive hover:bg-destructive/10 lg:self-auto"
        >
          <LogOut className="mr-1.5 h-3.5 w-3.5" />
          <span>{cms.logoutLabel || "Logout"}</span>
        </Button>
      </div>

      {/* Feedback Banner */}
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

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-border/80 bg-card/90 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">
              {kpiLabels.students || "Department Students"}
            </span>
            <Users className="h-4 w-4 text-emerald-500" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-foreground">
            {stats.studentCount || 0}
          </p>
        </div>

        <div className="rounded-2xl border border-border/80 bg-card/90 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">
              {kpiLabels.assignments || "Active Assignments"}
            </span>
            <FileText className="h-4 w-4 text-sky-500" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-foreground">
            {stats.assignmentCount || 0}
          </p>
        </div>

        <div className="rounded-2xl border border-border/80 bg-card/90 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">
              {kpiLabels.pendingGrading || "Pending Grading"}
            </span>
            <Clock className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-foreground">
            {stats.pendingGradingCount || 0}
          </p>
        </div>

        <div className="rounded-2xl border border-border/80 bg-card/90 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">
              {kpiLabels.announcements || "Department Notices"}
            </span>
            <Bell className="h-4 w-4 text-emerald-500" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-foreground">
            {stats.announcementCount || 0}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => {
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

      {/* TAB 1: Assignments & Grading */}
      {activeTab === "assignments" && (
        <div className="space-y-6">
          <form
            onSubmit={handleSaveAssignment}
            className="space-y-4 rounded-3xl border border-border/80 bg-card/90 p-6 shadow-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-1.5 text-base font-extrabold text-foreground">
                {editingAssignmentId ? (
                  <Pencil className="h-4 w-4 text-amber-500" />
                ) : (
                  <Plus className="h-4 w-4 text-emerald-500" />
                )}
                <span>
                  {editingAssignmentId
                    ? assignCms.editHeading || "Edit Assignment"
                    : `${assignCms.createHeading || "Post New Assignment"} (${profile.department})`}
                </span>
              </h2>
              {editingAssignmentId && (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setEditingAssignmentId(null);
                    setAssignForm(EMPTY_ASSIGN_FORM);
                  }}
                  className="text-xs text-muted-foreground"
                >
                  <X className="mr-1 h-3.5 w-3.5" />
                  Cancel Edit
                </Button>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <input
                required
                placeholder="Assignment Title"
                value={assignForm.title}
                onChange={(e) =>
                  setAssignForm((p) => ({ ...p, title: e.target.value }))
                }
                className="rounded-xl border border-border/80 bg-background px-3 py-2 text-xs"
              />
              <select
                value={assignForm.programme}
                onChange={(e) =>
                  setAssignForm((p) => ({
                    ...p,
                    programme: e.target.value,
                    semester: "",
                    subjectCode: "",
                    courseCode: "",
                    courseTitle: "",
                  }))
                }
                className="rounded-xl border border-border/80 bg-background px-3 py-2 text-xs"
              >
                <option value="">Select Programme...</option>
                {assignProgrammes.map((programme) => (
                  <option key={programme.id || programme.title} value={programme.title}>
                    {programme.title}
                  </option>
                ))}
              </select>
              <select
                required
                value={assignForm.semester}
                disabled={!assignProgramme}
                onChange={(e) =>
                  setAssignForm((p) => ({
                    ...p,
                    semester: e.target.value,
                    subjectCode: "",
                    courseCode: "",
                    courseTitle: "",
                  }))
                }
                className="rounded-xl border border-border/80 bg-background px-3 py-2 text-xs disabled:opacity-50"
              >
                <option value="">Select Semester...</option>
                {assignSemesters.map((term) => (
                  <option key={term.semester} value={term.semester}>
                    {term.semester}
                  </option>
                ))}
              </select>
              <select
                required
                value={assignForm.subjectCode}
                disabled={!assignForm.semester}
                onChange={(e) => {
                  const subject = assignSubjects.find(
                    (s) => s.code === e.target.value,
                  );
                  setAssignForm((p) => ({
                    ...p,
                    subjectCode: e.target.value,
                    courseCode: subject?.code || e.target.value,
                    courseTitle: subject?.title || "",
                  }));
                }}
                className="rounded-xl border border-border/80 bg-background px-3 py-2 text-xs disabled:opacity-50"
              >
                <option value="">Select Subject...</option>
                {assignSubjects.map((subject) => (
                  <option key={subject.code} value={subject.code}>
                    {subject.code} — {subject.title}
                  </option>
                ))}
              </select>
              <select
                value={assignForm.section}
                onChange={(e) =>
                  setAssignForm((p) => ({ ...p, section: e.target.value }))
                }
                className="rounded-xl border border-border/80 bg-background px-3 py-2 text-xs"
              >
                <option value="">All Sections</option>
                {sectionOptions.map((sec) => (
                  <option key={sec} value={sec}>
                    {sec}
                  </option>
                ))}
              </select>
              <input
                required
                type="date"
                value={assignForm.dueDate}
                onChange={(e) =>
                  setAssignForm((p) => ({ ...p, dueDate: e.target.value }))
                }
                className="rounded-xl border border-border/80 bg-background px-3 py-2 text-xs"
              />
              <input
                type="number"
                min={1}
                placeholder="Max Marks"
                value={assignForm.maxMarks}
                onChange={(e) =>
                  setAssignForm((p) => ({ ...p, maxMarks: e.target.value }))
                }
                className="rounded-xl border border-border/80 bg-background px-3 py-2 text-xs"
              />
              <input
                placeholder="Description / Instructions"
                value={assignForm.description}
                onChange={(e) =>
                  setAssignForm((p) => ({ ...p, description: e.target.value }))
                }
                className="rounded-xl border border-border/80 bg-background px-3 py-2 text-xs sm:col-span-2"
              />
            </div>

            <Button
              type="submit"
              disabled={busy}
              className="rounded-xl bg-emerald-500 text-xs font-bold text-slate-950 hover:bg-emerald-400"
            >
              {editingAssignmentId
                ? assignCms.updateButton || "Update Assignment"
                : assignCms.publishButton || "Publish Assignment"}
            </Button>
          </form>

          {assignments.map((item) => (
            <div
              key={item._id}
              className="space-y-4 rounded-3xl border border-border/80 bg-card/90 p-6 shadow-xs"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 font-mono text-[11px] font-bold text-amber-700 dark:text-amber-300">
                      {item.courseCode}
                    </span>
                    <span className="text-xs font-semibold text-muted-foreground">
                      {item.semester} • Max {item.maxMarks} Marks
                    </span>
                    <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                      {item.gradedCount}/{item.submissionCount} Graded
                    </span>
                  </div>
                  <h3 className="mt-1.5 text-base font-extrabold text-foreground">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {item.description}
                  </p>
                </div>

                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => handleStartEditAssignment(item)}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => deleteAssignment(item._id)}
                    className="text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {item.submissions?.length > 0 ? (
                <div className="space-y-2.5 border-t border-border/60 pt-4">
                  {item.submissions.map((sub) => {
                    const input = gradeInputs[sub._id] || {
                      marksAwarded: sub.marksAwarded ?? "",
                      feedback: sub.feedback ?? "",
                    };
                    return (
                      <div
                        key={sub._id}
                        className="flex flex-col justify-between gap-3 rounded-2xl border border-border/70 bg-background/70 p-3.5 lg:flex-row lg:items-center"
                      >
                        <div className="space-y-0.5 text-xs">
                          <p className="font-bold text-foreground">
                            {sub.studentName}{" "}
                            <span className="font-mono text-[11px] text-muted-foreground">
                              ({sub.registrationCode || sub.studentEmail})
                            </span>
                          </p>
                          <div className="flex flex-wrap items-center gap-3 text-[11px]">
                            <span
                              className={
                                sub.status === "Graded"
                                  ? "font-bold text-emerald-600 dark:text-emerald-400"
                                  : "font-bold text-amber-600 dark:text-amber-400"
                              }
                            >
                              {sub.status}
                            </span>
                            <a
                              href={`/api/upload/submissions/${sub._id}/file`}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 font-bold text-sky-600 hover:underline dark:text-sky-400"
                            >
                              <span>{sub.fileName}</span>
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <input
                            type="number"
                            min={0}
                            max={item.maxMarks}
                            placeholder={`Marks /${item.maxMarks}`}
                            value={input.marksAwarded}
                            onChange={(e) =>
                              setGradeInputs((prev) => ({
                                ...prev,
                                [sub._id]: {
                                  ...input,
                                  marksAwarded: e.target.value,
                                },
                              }))
                            }
                            className="w-24 rounded-lg border border-border/80 bg-background px-2.5 py-1.5 text-xs"
                          />
                          <input
                            placeholder="Feedback..."
                            value={input.feedback}
                            onChange={(e) =>
                              setGradeInputs((prev) => ({
                                ...prev,
                                [sub._id]: {
                                  ...input,
                                  feedback: e.target.value,
                                },
                              }))
                            }
                            className="w-44 rounded-lg border border-border/80 bg-background px-2.5 py-1.5 text-xs"
                          />
                          <Button
                            type="button"
                            size="sm"
                            disabled={busy}
                            onClick={() => handleGrade(sub._id)}
                            className="rounded-lg bg-emerald-500 text-xs font-bold text-slate-950 hover:bg-emerald-400"
                          >
                            <Award className="mr-1 h-3.5 w-3.5" />
                            <span>
                              {sub.status === "Graded"
                                ? assignCms.updateGradeButton || "Update Grade"
                                : assignCms.gradeButton || "Grade & Lock"}
                            </span>
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="border-t border-border/60 pt-3 text-xs text-muted-foreground">
                  {assignCms.emptySubmissionsText ||
                    "No student PDF submissions yet."}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* TAB 2: Attendance & Internal Marks (CMS cascade) */}
      {activeTab === "academics" && (
        <FacultyAcademicsPanel
          catalog={catalog}
          availableSections={data?.availableSections || []}
          academicsCms={acadCms}
          profile={profile}
          onSaved={refetch}
          showBanner={showBanner}
        />
      )}

      {/* TAB 3: Announcements */}
      {activeTab === "announcements" && (
        <div className="space-y-6">
          <form
            onSubmit={handleSaveAnnouncement}
            className="space-y-4 rounded-3xl border border-border/80 bg-card/90 p-6 shadow-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-extrabold text-foreground">
                {editingAnnouncementId
                  ? annCms.editHeading || "Edit Department Announcement"
                  : annCms.createHeading || "Publish Department Announcement"}
              </h2>
              {editingAnnouncementId && (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setEditingAnnouncementId(null);
                    setAnnForm(EMPTY_ANN_FORM);
                    setAnnFile(null);
                    if (annFileInputRef.current) annFileInputRef.current.value = "";
                  }}
                  className="text-xs text-muted-foreground"
                >
                  <X className="mr-1 h-3.5 w-3.5" />
                  Cancel Edit
                </Button>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <input
                required
                placeholder="Notice Title"
                value={annForm.title}
                onChange={(e) =>
                  setAnnForm((p) => ({ ...p, title: e.target.value }))
                }
                className="rounded-xl border border-border/80 bg-background px-3 py-2 text-xs sm:col-span-2"
              />
              <select
                value={annForm.category}
                onChange={(e) =>
                  setAnnForm((p) => ({ ...p, category: e.target.value }))
                }
                className="rounded-xl border border-border/80 bg-background px-3 py-2 text-xs"
              >
                <option value="Academic Notice">Academic Notice</option>
                <option value="Exam Form">Exam Form</option>
                <option value="Event Registration">Event Registration</option>
                <option value="Scholarship">Scholarship</option>
                <option value="General">General</option>
              </select>
              <select
                value={annForm.targetProgramme}
                onChange={(e) =>
                  setAnnForm((p) => ({
                    ...p,
                    targetProgramme: e.target.value,
                  }))
                }
                className="rounded-xl border border-border/80 bg-background px-3 py-2 text-xs"
              >
                <option value="All">All Programmes</option>
                {annProgrammes.map((programme) => (
                  <option key={programme.id || programme.title} value={programme.title}>
                    {programme.title}
                  </option>
                ))}
              </select>
              <select
                value={annForm.targetSemester}
                onChange={(e) =>
                  setAnnForm((p) => ({ ...p, targetSemester: e.target.value }))
                }
                className="rounded-xl border border-border/80 bg-background px-3 py-2 text-xs"
              >
                <option value="All">All Semesters</option>
                {annSemesterOptions.map((sem) => (
                  <option key={sem} value={sem}>
                    {sem}
                  </option>
                ))}
              </select>
              <select
                value={annForm.targetSection}
                onChange={(e) =>
                  setAnnForm((p) => ({ ...p, targetSection: e.target.value }))
                }
                className="rounded-xl border border-border/80 bg-background px-3 py-2 text-xs"
              >
                <option value="All">All Sections</option>
                {sectionOptions.map((sec) => (
                  <option key={sec} value={sec}>
                    {sec}
                  </option>
                ))}
              </select>
              <textarea
                required
                rows={2}
                placeholder="Announcement details..."
                value={annForm.summary}
                onChange={(e) =>
                  setAnnForm((p) => ({ ...p, summary: e.target.value }))
                }
                className="rounded-xl border border-border/80 bg-background px-3 py-2 text-xs sm:col-span-2 lg:col-span-3"
              />
              <div className="flex flex-col justify-between gap-2">
                <input
                  type="date"
                  value={annForm.deadlineDate}
                  onChange={(e) =>
                    setAnnForm((p) => ({ ...p, deadlineDate: e.target.value }))
                  }
                  className="rounded-xl border border-border/80 bg-background px-3 py-2 text-xs"
                />
                <label className="flex items-center gap-2 text-xs font-semibold">
                  <input
                    type="checkbox"
                    checked={annForm.pinned}
                    onChange={(e) =>
                      setAnnForm((p) => ({ ...p, pinned: e.target.checked }))
                    }
                  />
                  <span>Pin Notice</span>
                </label>
              </div>
            </div>

            <div className="flex flex-col gap-2 rounded-xl border border-dashed border-border bg-background/60 p-3 text-xs sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1">
                <p className="font-semibold text-foreground">
                  Attachment (optional)
                </p>
                <p className="text-[11px] text-muted-foreground">
                  Photo, PDF, or document. Max 15 MB.
                </p>
                {annForm.attachmentName && !annFile && (
                  <p className="text-[11px] text-emerald-600 dark:text-emerald-400">
                    Current file: {annForm.attachmentName}
                  </p>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={annFileInputRef}
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,.gif,.avif,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt"
                  onChange={(e) => setAnnFile(e.target.files?.[0] || null)}
                  className="max-w-full text-[11px] text-muted-foreground file:mr-2 file:cursor-pointer file:rounded-lg file:border-0 file:bg-emerald-500/15 file:px-2.5 file:py-1.5 file:text-[11px] file:font-bold file:text-emerald-700 dark:file:text-emerald-300"
                />
                {annForm.attachmentUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      setAnnForm((p) => ({
                        ...p,
                        attachmentUrl: "",
                        attachmentPublicId: "",
                        attachmentName: "",
                        attachmentType: "",
                      }));
                      setAnnFile(null);
                      if (annFileInputRef.current)
                        annFileInputRef.current.value = "";
                    }}
                    className="cursor-pointer rounded-lg border border-destructive/40 px-2.5 py-1 text-[11px] font-bold text-destructive hover:bg-destructive/10"
                  >
                    Remove attachment
                  </button>
                )}
              </div>
            </div>

            <Button
              type="submit"
              disabled={busy}
              className="rounded-xl bg-emerald-500 text-xs font-bold text-slate-950 hover:bg-emerald-400"
            >
              {editingAnnouncementId
                ? annCms.updateButton || "Update Notice"
                : annCms.publishButton || "Publish Notice"}
            </Button>
          </form>

          <div className="space-y-3">
            {announcements.map((ann) => (
              <div
                key={ann._id}
                className="flex items-start justify-between gap-4 rounded-3xl border border-border/80 bg-card/90 p-5 shadow-xs"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {ann.pinned && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-extrabold text-slate-950">
                        <Pin className="h-3 w-3" />{" "}
                        {annCms.pinnedLabel || "PINNED"}
                      </span>
                    )}
                    <span className="rounded-full bg-sky-500/15 px-2.5 py-0.5 text-[11px] font-bold text-sky-600 dark:text-sky-400">
                      {ann.category}
                    </span>
                    <span className="text-[11px] text-muted-foreground">
                      {ann.targetFaculty} • {ann.targetSemester}
                    </span>
                  </div>
                  <h3 className="text-sm font-extrabold text-foreground">
                    {ann.title}
                  </h3>
                  <p className="text-xs text-muted-foreground">{ann.summary}</p>
                  {ann.attachmentUrl && (
                    <a
                      href={ann.attachmentUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 hover:underline dark:text-emerald-400"
                    >
                      <span>{ann.attachmentName || "View attachment"}</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => handleStartEditAnnouncement(ann)}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => deleteAnnouncement(ann._id)}
                    className="text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
