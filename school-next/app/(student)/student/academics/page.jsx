"use client";

import * as React from "react";
import { useStudentPortal } from "@/lib/useStudentPortal";
import {
  BarChart3,
  Award,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  FlaskConical,
  CalendarCheck,
  Calculator,
} from "lucide-react";

function computeInternal(rec) {
  const hasPractical = Boolean(rec.hasPractical);
  const rawInternal = Math.max(
    0,
    Math.min(100, Number(rec.internalMarks) || 0),
  );
  const rawPractical = hasPractical
    ? Math.max(0, Math.min(100, Number(rec.practicalMarks) || 0))
    : 0;

  const internalScaled =
    rec.internalScaled !== undefined
      ? Number(rec.internalScaled)
      : hasPractical
        ? Number(((rawInternal / 100) * 25).toFixed(2))
        : Number(((rawInternal / 100) * 50).toFixed(2));

  const practicalScaled =
    rec.practicalScaled !== undefined
      ? Number(rec.practicalScaled)
      : hasPractical
        ? Number(((rawPractical / 100) * 25).toFixed(2))
        : 0;

  const totalInternal =
    rec.totalInternalMarks !== undefined
      ? Number(rec.totalInternalMarks)
      : Number(Math.min(50, internalScaled + practicalScaled).toFixed(2));

  return {
    hasPractical,
    rawInternal,
    rawPractical,
    internalScaled,
    practicalScaled,
    totalInternal,
  };
}

export default function StudentAcademicsPage() {
  const { data, loading, error } = useStudentPortal();
  const [selectedSemester, setSelectedSemester] = React.useState("All");
  const [activeTab, setActiveTab] = React.useState("attendance");

  const profile = data?.profile || {};
  const cms = data?.portalCms?.academics || {};
  const summaryLabels = cms.summaryLabels || {};
  const tabLabels = cms.tabs || {};
  const threshold = Number(cms.attendanceThreshold) || 75;

  const deptLabel = profile.department || profile.faculty || "your department";
  const records = React.useMemo(
    () => data?.academicRecords || [],
    [data?.academicRecords],
  );

  const catalogSemesters = React.useMemo(() => {
    const programmes = data?.catalog?.programmes || [];
    const enrolled = String(profile.programme || "").trim().toLowerCase();
    const match =
      programmes.find(
        (p) => String(p.title || "").trim().toLowerCase() === enrolled,
      ) ||
      programmes.find(
        (p) =>
          enrolled && String(p.title || "").toLowerCase().includes(enrolled),
      );
    const list = match
      ? match.semesters || []
      : programmes.flatMap((p) => p.semesters || []);
    return list.map((s) => s.semester).filter(Boolean);
  }, [data?.catalog, profile.programme]);

  const semesters = React.useMemo(() => {
    const set = new Set(["All"]);
    catalogSemesters.forEach((sem) => set.add(sem));
    records.forEach((r) => {
      if (r.semester) set.add(r.semester);
    });
    return Array.from(set);
  }, [records, catalogSemesters]);

  const visibleRecords = React.useMemo(() => {
    if (selectedSemester === "All") return records;
    return records.filter((r) => r.semester === selectedSemester);
  }, [records, selectedSemester]);

  const practicalRecords = React.useMemo(
    () => visibleRecords.filter((r) => Boolean(r.hasPractical)),
    [visibleRecords],
  );

  const hasAnyPractical = practicalRecords.length > 0;

  React.useEffect(() => {
    if (activeTab === "practical" && !hasAnyPractical) {
      setActiveTab("attendance");
    }
  }, [activeTab, hasAnyPractical]);

  const stats = React.useMemo(() => {
    if (visibleRecords.length === 0) {
      return { attendancePct: 0, avgInternal: "0.00", totalCredits: 0 };
    }
    const attended = visibleRecords.reduce(
      (s, r) => s + (r.attendedClasses || 0),
      0,
    );
    const total = visibleRecords.reduce((s, r) => s + (r.totalClasses || 0), 0);
    const credits = visibleRecords.reduce((s, r) => s + (r.credits || 3), 0);
    const internalSum = visibleRecords.reduce(
      (s, r) => s + computeInternal(r).totalInternal,
      0,
    );
    return {
      attendancePct: total > 0 ? Math.round((attended / total) * 100) : 0,
      avgInternal: (internalSum / visibleRecords.length).toFixed(2),
      totalCredits: credits,
    };
  }, [visibleRecords]);

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 py-20 text-xs text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin text-emerald-500" />
        <span>Loading attendance, practical & internal grade records...</span>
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

  const tabs = [
    {
      id: "attendance",
      label: tabLabels.attendance || "Attendance",
      icon: CalendarCheck,
    },
    ...(hasAnyPractical
      ? [
          {
            id: "practical",
            label: tabLabels.practical || "Practical (25%)",
            icon: FlaskConical,
          },
        ]
      : []),
    {
      id: "internal",
      label: tabLabels.internal || "Final Internal Grade (50%)",
      icon: Calculator,
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="rounded-3xl border border-border/80 bg-card/90 p-6 shadow-xs">
        <div className="mb-1.5 inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-3 py-0.5 text-[11px] font-bold tracking-wider text-emerald-600 uppercase dark:text-emerald-400">
          <BarChart3 className="h-3 w-3" />
          <span>{cms.badge || "Internal Evaluation & Attendance"}</span>
        </div>
        <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
          {cms.title || "Attendance & Internal Grades"}
        </h1>
        <p className="mt-1 text-xs text-muted-foreground">
          College internal marks for{" "}
          <strong className="text-foreground">{deptLabel}</strong>
          {profile.programme ? ` (${profile.programme})` : ""}
          {profile.section ? ` • ${profile.section}` : ""} are capped at{" "}
          <strong className="text-foreground">50%</strong> (25% Theory + 25%
          Practical if applicable, or 50% Theory only). The remaining 50% is
          evaluated in the Board Exam.
        </p>
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-border/80 bg-card/90 p-5">
          <p className="text-xs font-semibold text-muted-foreground">
            {summaryLabels.attendance || "Cumulative Attendance"}
          </p>
          <p className="mt-2 text-3xl font-extrabold text-foreground">
            {stats.attendancePct}%
          </p>
          <p className="mt-1 flex items-center gap-1 text-[11px]">
            {stats.attendancePct >= threshold ? (
              <span className="inline-flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" /> Meets {threshold}% Exam
                Eligibility
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 font-semibold text-amber-600 dark:text-amber-400">
                <AlertTriangle className="h-3.5 w-3.5" /> Attendance Warning
                (&lt;{threshold}%)
              </span>
            )}
          </p>
        </div>

        <div className="rounded-2xl border border-border/80 bg-card/90 p-5">
          <p className="text-xs font-semibold text-muted-foreground">
            {summaryLabels.internal || "Avg. Total Internal (out of 50)"}
          </p>
          <p className="mt-2 text-3xl font-extrabold text-foreground">
            {stats.avgInternal}{" "}
            <span className="text-sm font-semibold text-muted-foreground">
              / 50
            </span>
          </p>
          <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-amber-600 dark:text-amber-400">
            <Award className="h-3.5 w-3.5" />
            <span>
              {summaryLabels.forwardedBadge || "Forwarded to Board Exam"}
            </span>
          </p>
        </div>

        <div className="rounded-2xl border border-border/80 bg-card/90 p-5">
          <p className="text-xs font-semibold text-muted-foreground">
            {summaryLabels.credits || "Enrolled Credits"}
          </p>
          <p className="mt-2 text-3xl font-extrabold text-foreground">
            {stats.totalCredits}
          </p>
          <p className="mt-1 text-[11px] text-muted-foreground">
            Across {visibleRecords.length} subject(s)
          </p>
        </div>
      </div>

      {/* Semester Filter */}
      {semesters.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {semesters.map((sem) => (
            <button
              key={sem}
              type="button"
              onClick={() => setSelectedSemester(sem)}
              className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                selectedSemester === sem
                  ? "bg-emerald-500 text-slate-950"
                  : "border border-border/80 bg-card/80 text-muted-foreground hover:text-foreground"
              }`}
            >
              {sem}
            </button>
          ))}
        </div>
      )}

      {/* Sub-Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-border/70 pb-3">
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

      {/* Tab Content */}
      <div className="overflow-hidden rounded-3xl border border-border/80 bg-card/90 shadow-xs">
        {visibleRecords.length === 0 ? (
          <div className="p-12 text-center text-xs text-muted-foreground">
            {cms.emptyMessage ||
              "No attendance or internal grade records published yet."}
          </div>
        ) : activeTab === "attendance" ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border/70 bg-background/60 text-[11px] font-bold tracking-wider text-muted-foreground uppercase">
                <tr>
                  <th className="px-4 py-3.5">Course & Semester</th>
                  <th className="px-4 py-3.5">Attendance Progress</th>
                  <th className="px-4 py-3.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {visibleRecords.map((rec) => {
                  const pct =
                    rec.totalClasses > 0
                      ? Math.round(
                          (rec.attendedClasses / rec.totalClasses) * 100,
                        )
                      : 0;
                  return (
                    <tr key={rec._id} className="hover:bg-accent/40">
                      <td className="px-4 py-3.5">
                        <p className="font-bold text-foreground">
                          <span className="mr-1.5 font-mono text-emerald-600 dark:text-emerald-400">
                            {rec.courseCode}
                          </span>
                          {rec.courseTitle}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {rec.semester} • {rec.credits} Credits
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="w-44 space-y-1">
                          <div className="flex justify-between text-[11px] font-semibold">
                            <span>
                              {rec.attendedClasses}/{rec.totalClasses} classes
                            </span>
                            <span>{pct}%</span>
                          </div>
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                            <div
                              className={`h-full rounded-full ${
                                pct >= threshold
                                  ? "bg-emerald-500"
                                  : "bg-amber-500"
                              }`}
                              style={{ width: `${Math.min(100, pct)}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            pct >= threshold
                              ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                              : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                          }`}
                        >
                          {pct >= threshold
                            ? summaryLabels.eligibleLabel || "Eligible"
                            : summaryLabels.lowAttendanceLabel ||
                              "Low Attendance"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : activeTab === "practical" ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border/70 bg-background/60 text-[11px] font-bold tracking-wider text-muted-foreground uppercase">
                <tr>
                  <th className="px-4 py-3.5">Course & Semester</th>
                  <th className="px-4 py-3.5">Practical Score (100)</th>
                  <th className="px-4 py-3.5 text-right">
                    Scaled to Internal (25%)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {practicalRecords.map((rec) => {
                  const calc = computeInternal(rec);
                  return (
                    <tr key={rec._id} className="hover:bg-accent/40">
                      <td className="px-4 py-3.5">
                        <p className="font-bold text-foreground">
                          <span className="mr-1.5 font-mono text-emerald-600 dark:text-emerald-400">
                            {rec.courseCode}
                          </span>
                          {rec.courseTitle}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {rec.semester} • {rec.credits} Credits
                        </p>
                      </td>
                      <td className="px-4 py-3.5 font-mono font-semibold">
                        {calc.rawPractical} / 100
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono font-extrabold text-emerald-600 dark:text-emerald-400">
                        {calc.practicalScaled} / 25
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border/70 bg-background/60 text-[11px] font-bold tracking-wider text-muted-foreground uppercase">
                <tr>
                  <th className="px-4 py-3.5">Course & Split</th>
                  <th className="px-4 py-3.5">Theory Internal</th>
                  <th className="px-4 py-3.5">Practical (25%)</th>
                  <th className="px-4 py-3.5">Total Internal (50%)</th>
                  <th className="px-4 py-3.5 text-right">Internal Grade</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {visibleRecords.map((rec) => {
                  const calc = computeInternal(rec);
                  return (
                    <tr key={rec._id} className="hover:bg-accent/40">
                      <td className="px-4 py-3.5">
                        <p className="font-bold text-foreground">
                          <span className="mr-1.5 font-mono text-emerald-600 dark:text-emerald-400">
                            {rec.courseCode}
                          </span>
                          {rec.courseTitle}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {rec.semester} •{" "}
                          {calc.hasPractical
                            ? "25% Theory + 25% Practical"
                            : "50% Theory Only"}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 font-mono">
                        <span className="font-bold text-foreground">
                          {calc.internalScaled}
                        </span>
                        <span className="text-muted-foreground">
                          {" "}
                          / {calc.hasPractical ? "25" : "50"} (
                          {calc.rawInternal}
                          /100)
                        </span>
                      </td>
                      <td className="px-4 py-3.5 font-mono">
                        {calc.hasPractical ? (
                          <>
                            <span className="font-bold text-foreground">
                              {calc.practicalScaled}
                            </span>
                            <span className="text-muted-foreground">
                              {" "}
                              / 25 ({calc.rawPractical}/100)
                            </span>
                          </>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 font-mono font-extrabold text-foreground">
                        {calc.totalInternal} / 50
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <span className="inline-flex rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-mono text-xs font-extrabold text-emerald-700 dark:text-emerald-300">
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
  );
}
