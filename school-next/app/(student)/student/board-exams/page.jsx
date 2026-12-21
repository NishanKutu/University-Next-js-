"use client";

import * as React from "react";
import { useStudentPortal } from "@/lib/useStudentPortal";
import { Award, Loader2, CheckCircle2, Clock } from "lucide-react";

export default function StudentBoardExamsPage() {
  const { data, loading, error } = useStudentPortal();
  const [selectedSemester, setSelectedSemester] = React.useState("All");

  const profile = data?.profile || {};
  const cms = data?.portalCms?.boardExams || {};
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

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 py-20 text-xs text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin text-emerald-500" />
        <span>Loading published board exam results...</span>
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

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="rounded-3xl border border-border/80 bg-card/90 p-6 shadow-xs">
        <div className="mb-1.5 inline-flex items-center gap-1.5 rounded-full border border-amber-500/35 bg-amber-500/10 px-3 py-0.5 text-[11px] font-bold tracking-wider text-amber-600 uppercase dark:text-amber-400">
          <Award className="h-3 w-3" />
          <span>{cms.badge || "Published Board Results"}</span>
        </div>
        <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
          {cms.title || "Board Exam Results"}
        </h1>
        <p className="mt-1 text-xs text-muted-foreground">
          {cms.subtitlePrefix ||
            "Official semester results uploaded by Administration for"}{" "}
          <strong className="text-foreground">
            {profile.programme || profile.department}
          </strong>
          {profile.section ? ` • ${profile.section}` : ""}.
        </p>
      </div>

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

      <div className="overflow-hidden rounded-3xl border border-border/80 bg-card/90 shadow-xs">
        {visibleRecords.length === 0 ? (
          <div className="p-12 text-center text-xs text-muted-foreground">
            {cms.emptyMessage || "No board exam results uploaded yet."}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border/70 bg-background/60 text-[11px] font-bold tracking-wider text-muted-foreground uppercase">
                <tr>
                  <th className="px-4 py-3.5">Course & Semester</th>
                  <th className="px-4 py-3.5">Published Score</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Final Grade</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {visibleRecords.map((rec) => {
                  const isPublished =
                    (rec.boardGrade && rec.boardGrade !== "Pending") ||
                    (rec.boardMarks !== null &&
                      rec.boardMarks !== undefined &&
                      rec.boardMarks !== "");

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
                      <td className="px-4 py-3.5 font-mono font-bold text-foreground">
                        {rec.boardMarks !== null &&
                        rec.boardMarks !== undefined &&
                        rec.boardMarks !== ""
                          ? rec.boardMarks
                          : "—"}
                      </td>
                      <td className="px-4 py-3.5">
                        {isPublished ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                            <CheckCircle2 className="h-3.5 w-3.5" />{" "}
                            {rec.boardStatus ||
                              cms.publishedLabel ||
                              "Published"}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-muted-foreground">
                            <Clock className="h-3.5 w-3.5" />{" "}
                            {cms.pendingLabel || "Pending"}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <span className="inline-flex rounded-full bg-amber-500/15 px-2.5 py-0.5 font-mono text-xs font-extrabold text-amber-700 dark:text-amber-300">
                          {rec.boardGrade || cms.pendingLabel || "Pending"}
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
