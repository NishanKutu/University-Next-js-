"use client";

import * as React from "react";
import Link from "next/link";
import { useStudentPortal } from "@/lib/useStudentPortal";
import { parseDurationYears } from "@/lib/courseDuration";
import { Button } from "@/components/ui/button";
import {
  BookOpen,
  Building2,
  FileText,
  Bell,
  BarChart3,
  Clock,
  Award,
  CheckCircle2,
  Loader2,
  Hash,
  Layers,
  Lock,
  Upload,
  RotateCcw,
  ExternalLink,
  AlertCircle,
  CalendarClock,
} from "lucide-react";

export default function StudentDashboardPage() {
  const { data, loading, error, submitAssignment, unsubmitAssignment } =
    useStudentPortal();

  const [selectedFiles, setSelectedFiles] = React.useState({});
  const [notesMap, setNotesMap] = React.useState({});
  const [submittingId, setSubmittingId] = React.useState("");
  const [unsubmittingId, setUnsubmittingId] = React.useState("");
  const [banner, setBanner] = React.useState({ type: "", text: "" });

  const showBanner = (type, text) => {
    setBanner({ type, text });
    setTimeout(() => setBanner({ type: "", text: "" }), 4500);
  };

  const profile = data?.profile || {};
  const dashboardCms = data?.portalCms?.dashboard || {};
  const kpiLabels = dashboardCms.kpiLabels || {};

  const courses = React.useMemo(
    () => data?.departmentCourses || [],
    [data?.departmentCourses],
  );
  const enrolledCourse = data?.enrolledCourse || null;
  const assignments = data?.assignments || [];
  const announcements = data?.announcements || [];
  const records = data?.academicRecords || [];

  const pendingAssignments = assignments.filter((a) => !a.submission).length;
  const avgAttendance = React.useMemo(() => {
    if (records.length === 0) return 0;
    const totalAttended = records.reduce(
      (sum, r) => sum + (r.attendedClasses || 0),
      0,
    );
    const totalHeld = records.reduce(
      (sum, r) => sum + (r.totalClasses || 0),
      0,
    );
    return totalHeld > 0 ? Math.round((totalAttended / totalHeld) * 100) : 0;
  }, [records]);

  const handleSubmitPdf = async (assignmentId) => {
    setSubmittingId(assignmentId);
    try {
      const res = await submitAssignment({
        assignmentId,
        file: selectedFiles[assignmentId],
        notes: notesMap[assignmentId] || "",
      });
      setSelectedFiles((prev) => ({ ...prev, [assignmentId]: null }));
      showBanner("success", res.message || "Assignment PDF submitted.");
    } catch (err) {
      showBanner("error", err.message);
    } finally {
      setSubmittingId("");
    }
  };

  const handleUnsubmitPdf = async (assignmentId) => {
    if (
      typeof window !== "undefined" &&
      !window.confirm(
        "Withdraw your submitted PDF? You can re-upload a revised PDF before grading.",
      )
    ) {
      return;
    }
    setUnsubmittingId(assignmentId);
    try {
      const res = await unsubmitAssignment(assignmentId);
      showBanner("success", res.message || "Assignment unsubmitted.");
    } catch (err) {
      showBanner("error", err.message);
    } finally {
      setUnsubmittingId("");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 py-20 text-xs text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin text-emerald-500" />
        <span>Loading your department curriculum & student workspace...</span>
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

  const enrolledYears = parseDurationYears(enrolledCourse);
  const curriculumGroups = Array.isArray(enrolledCourse?.extractedCurriculum)
    ? enrolledCourse.extractedCurriculum
    : [];

  // Dynamic term count & total credits calculated from CMS curriculum
  const totalTerms = curriculumGroups.reduce(
    (sum, grp) =>
      sum +
      (Array.isArray(grp.terms) && grp.terms.length > 0 ? grp.terms.length : 0),
    0,
  );
  const displayTermCount = totalTerms > 0 ? totalTerms : enrolledYears * 2;
  const computedTotalCredits = curriculumGroups.reduce(
    (sum, grp) => sum + (Number(grp.totalCredits) || 0),
    0,
  );
  const displayCredits =
    enrolledCourse?.credits ||
    (computedTotalCredits > 0 ? `${computedTotalCredits} Credits` : null);

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Read-Only Welcome & Department/Programme Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-border/80 bg-card/90 p-6 shadow-xs lg:flex-row lg:items-center">
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-3 py-0.5 text-[11px] font-bold tracking-wider text-emerald-600 uppercase dark:text-emerald-400">
              <Building2 className="h-3 w-3" />
              <span>
                {dashboardCms.departmentPrefix || "Department of"}{" "}
                {profile.department}
              </span>
            </span>

            {profile.registrationCode && (
              <span className="inline-flex items-center gap-1 rounded-full border border-border/80 bg-background/80 px-3 py-0.5 font-mono text-[11px] font-bold text-foreground">
                <Hash className="h-3 w-3 text-amber-500" />
                <span>Roll No: {profile.registrationCode}</span>
              </span>
            )}
          </div>

          <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
            {dashboardCms.welcomePrefix || "Welcome back,"} {profile.name}
          </h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Programme:{" "}
            <strong className="text-foreground">
              {profile.programme || "Assigned Department Programme"}
            </strong>{" "}
            ({enrolledYears} {enrolledYears === 1 ? "Year" : "Years"}) • Current
            Cohort:{" "}
            <strong className="text-foreground">{profile.semester}</strong>
            {profile.section ? (
              <>
                {" "}• Section:{" "}
                <strong className="text-foreground">{profile.section}</strong>
              </>
            ) : null}
          </p>
        </div>

        <div className="inline-flex items-center gap-1.5 self-start rounded-full border border-border/80 bg-background/80 px-3.5 py-1.5 text-[11px] font-medium text-muted-foreground lg:self-auto">
          <Lock className="h-3 w-3 text-amber-500" />
          <span>
            {dashboardCms.lockNotice ||
              "Academic record & enrollment managed by Administration"}
          </span>
        </div>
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

      {/* Quick KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-border/80 bg-card/90 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">
              {kpiLabels.programmes || "Department Programmes"}
            </span>
            <BookOpen className="h-4 w-4 text-emerald-500" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-foreground">
            {courses.length}
          </p>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            Offered under {profile.department}
          </p>
        </div>

        <Link
          href="/student/assignments"
          className="rounded-2xl border border-border/80 bg-card/90 p-4 transition hover:border-amber-500/50"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">
              {kpiLabels.assignments || "Pending Assignments"}
            </span>
            <FileText className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-foreground">
            {pendingAssignments}
          </p>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            For {profile.semester} • PDF upload ready
          </p>
        </Link>

        <Link
          href="/student/announcements"
          className="rounded-2xl border border-border/80 bg-card/90 p-4 transition hover:border-sky-500/50"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">
              {kpiLabels.notices || "Active Notices"}
            </span>
            <Bell className="h-4 w-4 text-sky-500" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-foreground">
            {announcements.length}
          </p>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            Exam forms & event deadlines
          </p>
        </Link>

        <Link
          href="/student/academics"
          className="rounded-2xl border border-border/80 bg-card/90 p-4 transition hover:border-emerald-500/50"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">
              {kpiLabels.attendance || "Overall Attendance"}
            </span>
            <BarChart3 className="h-4 w-4 text-emerald-500" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-foreground">
            {avgAttendance}%
          </p>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            {avgAttendance >= 75
              ? "Eligible for final exams (≥75%)"
              : "Below 75% exam threshold"}
          </p>
        </Link>
      </div>

      {/* Enrolled Programme Full CMS Syllabus Breakdown (Read-Only) */}
      {enrolledCourse && (
        <div className="rounded-3xl border border-emerald-500/35 bg-card/95 p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 pb-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-emerald-500 px-3 py-0.5 text-[11px] font-extrabold text-slate-950">
                  {dashboardCms.enrolledBadge || "YOUR ENROLLED PROGRAMME"}
                </span>
                {enrolledCourse.code && (
                  <span className="font-mono text-xs font-bold text-muted-foreground">
                    {enrolledCourse.code}
                  </span>
                )}
                {enrolledCourse.level && (
                  <span className="rounded-full border border-border/80 px-2.5 py-0.5 text-[11px] text-muted-foreground">
                    {enrolledCourse.level}
                  </span>
                )}
              </div>
              <h2 className="mt-2 text-xl font-extrabold text-foreground">
                {enrolledCourse.title || enrolledCourse.name}
              </h2>
              <p className="mt-1 max-w-3xl text-xs leading-relaxed text-muted-foreground">
                {enrolledCourse.overview ||
                  enrolledCourse.description ||
                  enrolledCourse.subtitle}
              </p>
            </div>

            <div className="flex flex-wrap gap-3 text-xs">
              <div className="rounded-2xl border border-border/80 bg-background/80 px-3.5 py-2">
                <p className="text-[10px] text-muted-foreground uppercase">
                  Completion Duration
                </p>
                <p className="font-bold text-foreground">
                  {enrolledYears} {enrolledYears === 1 ? "Year" : "Years"} (
                  {displayTermCount} {displayTermCount === 1 ? "Term" : "Terms"}
                  )
                </p>
              </div>
              {displayCredits && (
                <div className="rounded-2xl border border-border/80 bg-background/80 px-3.5 py-2">
                  <p className="text-[10px] text-muted-foreground uppercase">
                    Credit Load
                  </p>
                  <p className="font-bold text-foreground">{displayCredits}</p>
                </div>
              )}
            </div>
          </div>

          {curriculumGroups.length > 0 && (
            <div className="mt-5 space-y-3">
              <p className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-muted-foreground uppercase">
                <Layers className="h-3.5 w-3.5 text-emerald-500" />
                <span>
                  {dashboardCms.curriculumHeading ||
                    "Curriculum & Core Modules (Synced with CMS)"}
                </span>
              </p>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {curriculumGroups.map((grp, gIdx) => {
                  const hasTerms =
                    Array.isArray(grp.terms) && grp.terms.length > 0;
                  const fallbackModules = Array.isArray(grp.modules)
                    ? grp.modules
                    : (grp.items || []).map((title) => ({
                        title,
                        credits: null,
                      }));

                  return (
                    <div
                      key={gIdx}
                      className="rounded-2xl border border-border/80 bg-background/70 p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400">
                          {grp.groupTitle}
                        </p>
                        {grp.totalCredits > 0 && (
                          <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                            {grp.totalCredits} cr
                          </span>
                        )}
                      </div>

                      {hasTerms ? (
                        <div className="mt-3 space-y-3">
                          {grp.terms.map((term, tIdx) => (
                            <div
                              key={tIdx}
                              className="space-y-1.5 border-t border-border/50 pt-2.5 first:border-t-0 first:pt-0"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <p className="text-[11px] font-bold text-muted-foreground uppercase">
                                  {term.semester}
                                </p>
                                {term.totalCredits > 0 && (
                                  <span className="font-mono text-[10px] font-semibold text-muted-foreground">
                                    {term.totalCredits} cr
                                  </span>
                                )}
                              </div>
                              <ul className="space-y-1.5">
                                {(term.modules || []).map((subj, sIdx) => (
                                  <li
                                    key={sIdx}
                                    className="flex items-start justify-between gap-2 text-xs text-foreground"
                                  >
                                    <span className="flex items-start gap-2">
                                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                                      <span>{subj.title}</span>
                                    </span>
                                    {subj.credits ? (
                                      <span className="shrink-0 rounded-full border border-border/80 bg-card px-1.5 py-0.5 font-mono text-[10px] font-semibold text-muted-foreground">
                                        {subj.credits} cr
                                      </span>
                                    ) : null}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <ul className="mt-2.5 space-y-1.5">
                          {fallbackModules.map((subj, sIdx) => (
                            <li
                              key={sIdx}
                              className="flex items-start justify-between gap-2 text-xs text-foreground"
                            >
                              <span className="flex items-start gap-2">
                                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                                <span>{subj.title}</span>
                              </span>
                              {subj.credits ? (
                                <span className="shrink-0 rounded-full border border-border/80 bg-card px-1.5 py-0.5 font-mono text-[10px] font-semibold text-muted-foreground">
                                  {subj.credits} cr
                                </span>
                              ) : null}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Assignments Workspace (Submit, Resubmit, or Unsubmit PDF) */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-extrabold text-foreground">
            Course Assignments ({profile.semester})
          </h2>
          <Link
            href="/student/assignments"
            className="text-xs font-bold text-amber-600 hover:underline dark:text-amber-400"
          >
            Open Full Assignments View →
          </Link>
        </div>

        {assignments.length === 0 ? (
          <div className="rounded-3xl border border-border/80 bg-card/90 p-8 text-center text-xs text-muted-foreground">
            No assignments posted yet for {profile.department} •{" "}
            {profile.semester}.
          </div>
        ) : (
          <div className="space-y-4">
            {assignments.map((item) => {
              const sub = item.submission;
              const isGraded = sub?.status === "Graded";

              return (
                <div
                  key={item._id}
                  className="rounded-3xl border border-border/80 bg-card/90 p-6 shadow-xs"
                >
                  <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-sky-500/15 px-2.5 py-0.5 text-[11px] font-bold text-sky-600 dark:text-sky-400">
                          {item.courseCode} • {item.courseTitle}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            sub
                              ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                              : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                          }`}
                        >
                          {sub ? (
                            <>
                              <CheckCircle2 className="h-3 w-3" />
                              <span>
                                {sub.status}
                                {sub.marksAwarded !== null &&
                                sub.marksAwarded !== undefined
                                  ? ` (${sub.marksAwarded}/${item.maxMarks})`
                                  : ""}
                              </span>
                            </>
                          ) : (
                            <>
                              <Clock className="h-3 w-3" />
                              <span>Pending Submission</span>
                            </>
                          )}
                        </span>
                      </div>

                      <h3 className="text-base font-extrabold text-foreground">
                        {item.title}
                      </h3>
                      <p className="max-w-2xl text-xs leading-relaxed text-muted-foreground">
                        {item.description}
                      </p>
                      <p className="pt-1 text-[11px] font-semibold text-muted-foreground">
                        Deadline:{" "}
                        <span className="text-foreground">
                          {new Date(item.dueDate).toLocaleDateString("en-US", {
                            weekday: "short",
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </span>{" "}
                        • Max Marks: {item.maxMarks}
                      </p>
                    </div>

                    <div className="w-full space-y-2.5 rounded-2xl border border-border/70 bg-background/70 p-4 lg:w-96">
                      {sub && (
                        <div className="space-y-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-2.5 text-[11px]">
                          <div className="flex items-center justify-between gap-2">
                            <span className="truncate font-semibold text-emerald-700 dark:text-emerald-300">
                              Submitted: {sub.fileName}
                            </span>
                            <div className="flex shrink-0 items-center gap-2">
                              <a
                                href={sub.pdfUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 font-bold text-amber-600 hover:underline dark:text-amber-400"
                              >
                                <span>View PDF</span>
                                <ExternalLink className="h-3 w-3" />
                              </a>

                              {!isGraded && (
                                <button
                                  type="button"
                                  disabled={unsubmittingId === item._id}
                                  onClick={() => handleUnsubmitPdf(item._id)}
                                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-destructive/40 bg-destructive/10 px-2 py-0.5 font-bold text-destructive transition hover:bg-destructive/20 disabled:opacity-50"
                                >
                                  <RotateCcw className="h-2.5 w-2.5" />
                                  <span>
                                    {unsubmittingId === item._id
                                      ? "Removing..."
                                      : "Unsubmit"}
                                  </span>
                                </button>
                              )}
                            </div>
                          </div>
                          {sub.feedback && (
                            <p className="text-muted-foreground">
                              Faculty Feedback: {sub.feedback}
                            </p>
                          )}
                        </div>
                      )}

                      {isGraded ? (
                        <p className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                          <Lock className="h-3 w-3 text-amber-500" />
                          <span>
                            Graded submissions are locked from changes.
                          </span>
                        </p>
                      ) : (
                        <>
                          <div>
                            <label className="mb-1 block text-[11px] font-semibold text-foreground">
                              {sub ? "Replace PDF File" : "Upload PDF Solution"}
                            </label>
                            <input
                              type="file"
                              accept="application/pdf,.pdf"
                              onChange={(e) =>
                                setSelectedFiles((prev) => ({
                                  ...prev,
                                  [item._id]: e.target.files?.[0] || null,
                                }))
                              }
                              className="w-full text-[11px] text-muted-foreground file:mr-2.5 file:cursor-pointer file:rounded-lg file:border-0 file:bg-amber-500/20 file:px-3 file:py-1.5 file:text-[11px] file:font-bold file:text-amber-700 dark:file:text-amber-300"
                            />
                          </div>

                          <input
                            type="text"
                            placeholder="Optional submission note..."
                            value={notesMap[item._id] || ""}
                            onChange={(e) =>
                              setNotesMap((prev) => ({
                                ...prev,
                                [item._id]: e.target.value,
                              }))
                            }
                            className="w-full rounded-xl border border-border/80 bg-background px-3 py-1.5 text-xs text-foreground focus:border-amber-500 focus:outline-none"
                          />

                          <Button
                            type="button"
                            size="sm"
                            disabled={submittingId === item._id}
                            onClick={() => handleSubmitPdf(item._id)}
                            className="w-full rounded-xl bg-amber-500 text-xs font-bold text-slate-950 hover:bg-amber-400"
                          >
                            {submittingId === item._id ? (
                              <>
                                <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                                <span>Uploading PDF...</span>
                              </>
                            ) : (
                              <>
                                <Upload className="mr-1.5 h-3.5 w-3.5" />
                                <span>
                                  {sub ? "Resubmit PDF" : "Submit Assignment"}
                                </span>
                              </>
                            )}
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Announcements & Academic Records Snapshot (Read-Only) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Notices */}
        <div className="space-y-3 rounded-3xl border border-border/80 bg-card/90 p-6 shadow-xs">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-foreground">
              Announcements & Exam Notices
            </h2>
            <Link
              href="/student/announcements"
              className="text-xs font-bold text-sky-600 hover:underline dark:text-sky-400"
            >
              All Notices →
            </Link>
          </div>

          {announcements.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              No active notices right now.
            </p>
          ) : (
            <div className="space-y-3">
              {announcements.slice(0, 3).map((ann) => (
                <div
                  key={ann._id}
                  className="rounded-2xl border border-border/70 bg-background/70 p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-bold text-amber-600 dark:text-amber-400">
                      {ann.category}
                    </span>
                    {ann.deadlineDate && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-500">
                        <CalendarClock className="h-3 w-3" />
                        <span>
                          {new Date(ann.deadlineDate).toLocaleDateString()}
                        </span>
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-xs font-bold text-foreground">
                    {ann.title}
                  </p>
                  <p className="mt-1 line-clamp-2 text-[11px] text-muted-foreground">
                    {ann.summary}
                  </p>
                  {ann.attachmentUrl && (
                    <a
                      href={ann.attachmentUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 hover:underline dark:text-emerald-400"
                    >
                      <span>{ann.attachmentName || "View attachment"}</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Read-Only Academic Records */}
        <div className="space-y-3 rounded-3xl border border-border/80 bg-card/90 p-6 shadow-xs">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-foreground">
              Academic Records & Attendance
            </h2>
            <Link
              href="/student/academics"
              className="text-xs font-bold text-emerald-600 hover:underline dark:text-emerald-400"
            >
              Full Transcript →
            </Link>
          </div>

          {records.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              No attendance or grade records published yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-border/70 text-[10px] font-bold text-muted-foreground uppercase">
                  <tr>
                    <th className="py-2 pr-3">Subject</th>
                    <th className="px-2 py-2">Attendance</th>
                    <th className="py-2 pl-2 text-right">Grade</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {records.map((rec) => {
                    const pct =
                      rec.totalClasses > 0
                        ? Math.round(
                            (rec.attendedClasses / rec.totalClasses) * 100,
                          )
                        : 0;
                    return (
                      <tr key={rec._id}>
                        <td className="py-2.5 pr-3">
                          <p className="font-bold text-foreground">
                            {rec.courseCode}
                          </p>
                          <p className="text-[11px] text-muted-foreground">
                            {rec.courseTitle}
                          </p>
                        </td>
                        <td className="px-2 py-2.5">
                          <span
                            className={`font-bold ${
                              pct >= 75 ? "text-emerald-500" : "text-red-500"
                            }`}
                          >
                            {pct}%
                          </span>{" "}
                          <span className="text-[11px] text-muted-foreground">
                            ({rec.attendedClasses}/{rec.totalClasses})
                          </span>
                        </td>
                        <td className="py-2.5 pl-2 text-right">
                          <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-bold text-amber-600 dark:text-amber-400">
                            {rec.letterGrade}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Other Programmes in Student's Department */}
      {courses.length > 1 && (
        <div className="space-y-4">
          <h2 className="text-base font-extrabold text-foreground">
            All Programmes in {profile.department}
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {courses.map((course, idx) => {
              const yrs = parseDurationYears(course);
              return (
                <div
                  key={course.id || idx}
                  className="flex flex-col justify-between rounded-3xl border border-border/80 bg-card/90 p-5 shadow-xs"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                        {course.level || "Degree Programme"}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        <span>
                          {yrs} {yrs === 1 ? "Year" : "Years"}
                        </span>
                      </span>
                    </div>
                    <h3 className="mt-3 text-sm font-extrabold text-foreground">
                      {course.title || course.name}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-xs text-muted-foreground">
                      {course.overview || course.description || course.subtitle}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-border/60 pt-3 text-[11px]">
                    <span className="inline-flex items-center gap-1 text-muted-foreground">
                      <Award className="h-3.5 w-3.5 text-amber-500" />
                      <span>{course.department || profile.department}</span>
                    </span>
                    <Link
                      href="/courses"
                      className="font-bold text-emerald-600 hover:underline dark:text-emerald-400"
                    >
                      Full Syllabus →
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
