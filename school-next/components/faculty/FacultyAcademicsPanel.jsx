"use client";

import * as React from "react";
import { API_BASE_URL } from "@/lib/authSession";
import {
  getDepartments,
  getProgrammes,
  getSemesters,
  getSubjects,
  normalizeKey,
} from "@/lib/academicCascade";
import { Button } from "@/components/ui/button";
import {
  AlertCircle,
  BarChart3,
  Loader2,
  Save,
} from "lucide-react";

function buildDrafts(roster, subjectCode) {
  const map = {};
  const key = normalizeKey(subjectCode);
  (roster?.academicRecords || []).forEach((rec) => {
    const sid = String(rec.studentId?._id || rec.studentId || "");
    if (!sid) return;
    if (key && normalizeKey(rec.courseCode) !== key) return;
    map[sid] = {
      attendedClasses: rec.attendedClasses ?? "",
      totalClasses: rec.totalClasses ?? "",
      hasPractical: Boolean(rec.hasPractical),
      internalMarks: rec.internalMarks ?? "",
      practicalMarks: rec.practicalMarks ?? "",
      section: rec.section || rec.studentId?.section || "",
    };
  });
  return map;
}

const EMPTY_DRAFT = {
  attendedClasses: "",
  totalClasses: "",
  hasPractical: false,
  internalMarks: "",
  practicalMarks: "",
  section: "",
};

export default function FacultyAcademicsPanel({
  catalog,
  availableSections = [],
  academicsCms = {},
  profile = {},
  onSaved,
  showBanner,
}) {
  const departments = React.useMemo(() => getDepartments(catalog), [catalog]);
  const ownDepartment = String(profile.department || "").trim();
  const initialDepartment = React.useMemo(() => {
    const match = departments.find(
      (d) => normalizeKey(d) === normalizeKey(ownDepartment),
    );
    return match || departments[0] || ownDepartment || "";
  }, [departments, ownDepartment]);

  const [filters, setFilters] = React.useState({
    department: initialDepartment,
    programme: "",
    semester: "",
    section: "",
    subjectCode: "",
  });
  const [roster, setRoster] = React.useState(null);
  const [rosterLoading, setRosterLoading] = React.useState(false);
  const [rosterError, setRosterError] = React.useState("");
  const [drafts, setDrafts] = React.useState({});
  const [saving, setSaving] = React.useState(false);
  const [reloadTick, setReloadTick] = React.useState(0);

  const programmes = React.useMemo(
    () => getProgrammes(catalog, filters.department),
    [catalog, filters.department],
  );
  const selectedProgramme = React.useMemo(
    () =>
      programmes.find((p) => normalizeKey(p.title) === normalizeKey(filters.programme)) ||
      null,
    [programmes, filters.programme],
  );
  const semesters = React.useMemo(
    () => getSemesters(selectedProgramme),
    [selectedProgramme],
  );
  const subjects = React.useMemo(
    () => getSubjects(selectedProgramme, filters.semester),
    [selectedProgramme, filters.semester],
  );
  const selectedSubject = React.useMemo(
    () =>
      subjects.find((s) => normalizeKey(s.code) === normalizeKey(filters.subjectCode)) ||
      null,
    [subjects, filters.subjectCode],
  );
  const sectionOptions = React.useMemo(() => {
    const list = Array.isArray(availableSections) ? availableSections : [];
    if (list.length > 0) return list;
    return Array.isArray(roster?.sections) ? roster.sections : [];
  }, [availableSections, roster?.sections]);

  React.useEffect(() => {
    setFilters((prev) => {
      if (prev.department || !initialDepartment) return prev;
      return { ...prev, department: initialDepartment };
    });
  }, [initialDepartment]);

  React.useEffect(() => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value) params.set(key, value);
    });
    const controller = new AbortController();
    setRosterLoading(true);
    setRosterError("");

    fetch(`${API_BASE_URL}/faculty/roster?${params.toString()}`, {
      cache: "no-store",
      credentials: "include",
      signal: controller.signal,
    })
      .then(async (res) => {
        const json = await res.json().catch(() => ({}));
        if (!res.ok || !json?.success) {
          throw new Error(json?.message || "Failed to load student roster.");
        }
        return json;
      })
      .then((json) => {
        setRoster(json);
        setDrafts(buildDrafts(json, filters.subjectCode));
      })
      .catch((err) => {
        if (err.name === "AbortError") return;
        setRoster(null);
        setDrafts({});
        setRosterError(err.message || "Failed to load student roster.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setRosterLoading(false);
      });

    return () => controller.abort();
  }, [
    filters.department,
    filters.programme,
    filters.semester,
    filters.section,
    filters.subjectCode,
    reloadTick,
  ]);

  const students = roster?.students || [];
  const canSave = Boolean(
    filters.programme && filters.semester && filters.subjectCode,
  );

  const updateDraft = (studentId, patch) => {
    setDrafts((prev) => ({
      ...prev,
      [studentId]: {
        ...EMPTY_DRAFT,
        ...(prev[studentId] || {}),
        ...patch,
      },
    }));
  };

  const handleSaveAll = async () => {
    if (!canSave) {
      showBanner("error", "Select programme, semester, and subject first.");
      return;
    }
    const entries = Object.entries(drafts);
    if (entries.length === 0) {
      showBanner("error", "Enter attendance or marks for at least one student.");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(`${API_BASE_URL}/faculty/academics/bulk`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          department: filters.department,
          programme: filters.programme,
          semester: filters.semester,
          section: filters.section,
          subjectCode: filters.subjectCode,
          credits: selectedSubject?.credits ?? undefined,
          records: entries.map(([studentId, draft]) => ({
            studentId,
            attendedClasses: draft.attendedClasses,
            totalClasses: draft.totalClasses,
            hasPractical: Boolean(draft.hasPractical),
            internalMarks: draft.internalMarks,
            practicalMarks: draft.practicalMarks,
            section: draft.section,
          })),
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.success) {
        throw new Error(json?.message || "Failed to save attendance & marks.");
      }
      showBanner(
        "success",
        json.message || "Attendance & internal marks saved.",
      );
      setReloadTick((t) => t + 1);
      if (onSaved) onSaved();
    } catch (err) {
      showBanner("error", err.message || "Failed to save attendance & marks.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-4 rounded-3xl border border-border/80 bg-card/90 p-6 shadow-xs">
        <div>
          <h2 className="flex items-center gap-1.5 text-base font-extrabold text-foreground">
            <BarChart3 className="h-4 w-4 text-emerald-500" />
            <span>
              {academicsCms.createHeading ||
                "Record / Update Student Attendance & Marks"}
            </span>
          </h2>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            {academicsCms.internalHint ||
              "Internal evaluation is capped at 50% (25% Theory + 25% Practical if applicable, or 50% Theory only)."}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-muted-foreground">
              Department
            </label>
            <select
              value={filters.department}
              onChange={(e) =>
                setFilters({
                  department: e.target.value,
                  programme: "",
                  semester: "",
                  section: "",
                  subjectCode: "",
                })
              }
              className="w-full rounded-xl border border-border/80 bg-background px-3 py-2 text-xs"
            >
              <option value="">All Departments</option>
              {departments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-muted-foreground">
              Programme
            </label>
            <select
              value={filters.programme}
              onChange={(e) =>
                setFilters((prev) => ({
                  ...prev,
                  programme: e.target.value,
                  semester: "",
                  subjectCode: "",
                }))
              }
              className="w-full rounded-xl border border-border/80 bg-background px-3 py-2 text-xs"
            >
              <option value="">Select Programme...</option>
              {programmes.map((programme) => (
                <option key={programme.id || programme.title} value={programme.title}>
                  {programme.code && normalizeKey(programme.code) !== normalizeKey(programme.title)
                    ? `${programme.code} — ${programme.title}`
                    : programme.title}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-muted-foreground">
              Semester
            </label>
            <select
              value={filters.semester}
              disabled={!selectedProgramme}
              onChange={(e) =>
                setFilters((prev) => ({
                  ...prev,
                  semester: e.target.value,
                  subjectCode: "",
                }))
              }
              className="w-full rounded-xl border border-border/80 bg-background px-3 py-2 text-xs disabled:opacity-50"
            >
              <option value="">Select Semester...</option>
              {semesters.map((term) => (
                <option key={term.semester} value={term.semester}>
                  {term.semester}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-muted-foreground">
              {academicsCms.sectionLabel || "Section"}
            </label>
            <select
              value={filters.section}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, section: e.target.value }))
              }
              className="w-full rounded-xl border border-border/80 bg-background px-3 py-2 text-xs"
            >
              <option value="">All Sections</option>
              {sectionOptions.map((sec) => (
                <option key={sec} value={sec}>
                  {sec}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-muted-foreground">
              Subject
            </label>
            <select
              value={filters.subjectCode}
              disabled={!filters.semester}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, subjectCode: e.target.value }))
              }
              className="w-full rounded-xl border border-border/80 bg-background px-3 py-2 text-xs disabled:opacity-50"
            >
              <option value="">Select Subject...</option>
              {subjects.map((subject) => (
                <option key={subject.code} value={subject.code}>
                  {subject.code} — {subject.title}
                  {subject.credits ? ` (${subject.credits} cr)` : ""}
                </option>
              ))}
            </select>
          </div>
        </div>

        {!selectedSubject && (
          <p className="rounded-xl border border-border/70 bg-background/70 px-3 py-2 text-[11px] text-muted-foreground">
            Subjects come from the Courses CMS term modules. Select a programme,
            semester, and subject to load the roster and enter marks.
          </p>
        )}
      </div>

      {rosterError && (
        <div className="flex items-center gap-2 rounded-2xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-xs font-semibold text-destructive">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{rosterError}</span>
        </div>
      )}

      <div className="overflow-hidden rounded-3xl border border-border/80 bg-card/90 shadow-xs">
        {rosterLoading ? (
          <div className="flex items-center justify-center gap-2 py-12 text-xs text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin text-emerald-500" />
            <span>Loading students...</span>
          </div>
        ) : students.length === 0 ? (
          <div className="p-10 text-center text-xs text-muted-foreground">
            {filters.programme
              ? "No students match the selected cascade filters."
              : "Select a department and programme to load students."}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border/70 bg-background/60 text-[11px] font-bold text-muted-foreground uppercase">
                <tr>
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Section</th>
                  <th className="px-4 py-3">Attended</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Theory Internal (0–100)</th>
                  <th className="px-4 py-3">Practical</th>
                  <th className="px-4 py-3">Practical (0–100)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {students.map((student) => {
                  const sid = String(student._id);
                  const draft = { ...EMPTY_DRAFT, section: student.section || "", ...(drafts[sid] || {}) };
                  return (
                    <tr key={sid}>
                      <td className="px-4 py-3 font-semibold">
                        <p>{student.name}</p>
                        <p className="font-mono text-[10px] text-muted-foreground">
                          {student.registrationCode || student.email}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {draft.section || "—"}
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="number"
                          min={0}
                          value={draft.attendedClasses}
                          onChange={(e) =>
                            updateDraft(sid, { attendedClasses: e.target.value })
                          }
                          className="w-20 rounded-lg border border-border/80 bg-background px-2 py-1 text-xs"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="number"
                          min={0}
                          value={draft.totalClasses}
                          onChange={(e) =>
                            updateDraft(sid, { totalClasses: e.target.value })
                          }
                          className="w-20 rounded-lg border border-border/80 bg-background px-2 py-1 text-xs"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={draft.internalMarks}
                          onChange={(e) =>
                            updateDraft(sid, { internalMarks: e.target.value })
                          }
                          className="w-24 rounded-lg border border-border/80 bg-background px-2 py-1 text-xs"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          checked={Boolean(draft.hasPractical)}
                          onChange={(e) =>
                            updateDraft(sid, { hasPractical: e.target.checked })
                          }
                        />
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="number"
                          min={0}
                          max={100}
                          disabled={!draft.hasPractical}
                          value={draft.practicalMarks}
                          onChange={(e) =>
                            updateDraft(sid, { practicalMarks: e.target.value })
                          }
                          className="w-24 rounded-lg border border-border/80 bg-background px-2 py-1 text-xs disabled:opacity-50"
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[11px] text-muted-foreground">
          {Object.keys(drafts).length} student(s) ready to save
          {selectedSubject
            ? ` for ${selectedSubject.code} — ${selectedSubject.title}`
            : ""}
          .
        </p>
        <Button
          type="button"
          disabled={saving || !canSave || students.length === 0}
          onClick={handleSaveAll}
          className="rounded-xl bg-emerald-500 text-xs font-bold text-slate-950 hover:bg-emerald-400"
        >
          {saving ? (
            <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
          ) : (
            <Save className="mr-1.5 h-3.5 w-3.5" />
          )}
          <span>Save Attendance & Marks</span>
        </Button>
      </div>
    </div>
  );
}
