"use client";

import * as React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import AdminRepeaterList from "@/components/admin/AdminRepeaterList";
import { defaultCoursesPageData } from "@/lib/coursesFallbackData";
import {
  parseDurationYears,
  normalizeCurriculumByYear,
  normalizeModuleItem,
  getTermTotalCredits,
} from "@/lib/courseDuration";
import {
  Save,
  RotateCcw,
  ArrowUpRight,
  CheckCircle2,
  BookOpen,
  Plus,
  Trash2,
  Star,
  Eye,
  EyeOff,
} from "lucide-react";

import { API_BASE_URL } from "@/lib/authSession";

const inputCls =
  "w-full rounded-xl border border-border/80 bg-background/90 px-3.5 py-2 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20";

const labelCls = "mb-1.5 block text-xs font-semibold text-foreground";

function Field({ label, children }) {
  return (
    <div>
      <label className={labelCls}>{label}</label>
      {children}
    </div>
  );
}

function moveArrayItem(arr, fromIdx, toIdx) {
  if (toIdx < 0 || toIdx >= arr.length) return arr;
  const next = [...arr];
  const [moved] = next.splice(fromIdx, 1);
  next.splice(toIdx, 0, moved);
  return next;
}

function slugify(value = "") {
  return String(value)
    .toLowerCase()
    .trim()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function uniqueByLowerCase(list = []) {
  const seen = new Set();
  const result = [];
  for (const raw of list) {
    const value = String(raw || "").trim();
    if (!value) continue;
    const key = value.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(value);
  }
  return result;
}

function StringListEditor({
  title,
  addLabel,
  placeholder,
  items = [],
  onChange,
}) {
  return (
    <div className="space-y-2.5 rounded-xl border border-border/70 bg-card/60 p-4">
      <div className="flex items-center justify-between">
        <h5 className="text-xs font-bold tracking-wider text-amber-500 uppercase">
          {title} ({items.length})
        </h5>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => onChange([...items, ""])}
          className="h-7 rounded-full border-amber-500/40 px-3 text-[11px] hover:bg-amber-500/10"
        >
          <Plus className="mr-1 h-3 w-3 text-amber-500" />
          <span>{addLabel}</span>
        </Button>
      </div>

      {items.length === 0 ? (
        <p className="text-xs text-muted-foreground">No items added yet.</p>
      ) : (
        <div className="space-y-2">
          {items.map((val, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <input
                className={inputCls}
                placeholder={placeholder}
                value={val || ""}
                onChange={(e) =>
                  onChange(
                    items.map((item, i) => (i === idx ? e.target.value : item)),
                  )
                }
              />
              <Button
                type="button"
                size="icon"
                variant="ghost"
                onClick={() => onChange(items.filter((_, i) => i !== idx))}
                className="h-9 w-9 shrink-0 text-destructive hover:bg-destructive/10"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ModuleListEditor({
  title,
  addLabel,
  placeholder,
  items = [],
  onChange,
}) {
  const totalCredits = getTermTotalCredits(items);

  return (
    <div className="space-y-2.5 rounded-xl border border-border/70 bg-card/60 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <h5 className="text-xs font-bold tracking-wider text-amber-500 uppercase">
            {title} ({items.length})
          </h5>
          {totalCredits > 0 && (
            <span className="rounded-full bg-sky-500/15 px-2 py-0.5 text-[10px] font-bold text-sky-600 dark:text-sky-400">
              {totalCredits} Cr Total
            </span>
          )}
        </div>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => onChange([...items, { title: "", credits: "" }])}
          className="h-7 rounded-full border-amber-500/40 px-3 text-[11px] hover:bg-amber-500/10"
        >
          <Plus className="mr-1 h-3 w-3 text-amber-500" />
          <span>{addLabel}</span>
        </Button>
      </div>

      {items.length === 0 ? (
        <p className="text-xs text-muted-foreground">No subjects added yet.</p>
      ) : (
        <div className="space-y-2">
          {items.map((rawMod, idx) => {
            const mod = normalizeModuleItem(rawMod);

            const updateMod = (patch) => {
              const nextItem = { ...mod, ...patch };
              onChange(items.map((item, i) => (i === idx ? nextItem : item)));
            };

            return (
              <div key={idx} className="flex items-center gap-2">
                <input
                  className={`${inputCls} flex-1`}
                  placeholder={placeholder}
                  value={mod.title}
                  onChange={(e) => updateMod({ title: e.target.value })}
                />

                <div className="relative w-20 shrink-0">
                  <input
                    type="number"
                    min="0"
                    step="1"
                    className={`${inputCls} pr-7 text-center`}
                    placeholder="Cr"
                    aria-label="Subject credits"
                    value={mod.credits}
                    onChange={(e) => updateMod({ credits: e.target.value })}
                  />
                  <span className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 text-[10px] font-semibold text-muted-foreground">
                    Cr
                  </span>
                </div>

                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  onClick={() => onChange(items.filter((_, i) => i !== idx))}
                  className="h-9 w-9 shrink-0 text-destructive hover:bg-destructive/10"
                  aria-label="Remove subject"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

const TABS = [
  { id: "courses", label: "1. Departments, Programmes & Curriculum" },
  { id: "hero", label: "2. Courses Hero" },
  { id: "sections", label: "3. Catalog & Comparator Headers" },
  { id: "seo", label: "4. Page SEO" },
];

export default function CoursesPageEditorClient({ initialData = {} }) {
  const buildMergedState = React.useCallback((raw = {}) => {
    const rawList = Array.isArray(raw.courses)
      ? raw.courses
      : defaultCoursesPageData.courses;

    const normalizedCourses = rawList.map((c) => {
      const dept = String(c.department || c.school || "").trim();
      const years = parseDurationYears(c);
      const perYear = Math.max(1, Math.min(6, Number(c.termsPerYear) || 2));
      const termLabel = String(c.termLabel || "Semester").trim() || "Semester";
      const totalTerms = years * perYear;

      return {
        ...c,
        department: dept,
        school: dept,
        durationYears: years,
        termsPerYear: perYear,
        termLabel,
        duration:
          c.duration ||
          `${years} ${years === 1 ? "Year" : "Years"} (${totalTerms} ${termLabel}${totalTerms === 1 ? "" : "s"})`,
        semesters: normalizeCurriculumByYear(c, years, perYear, termLabel),
      };
    });

    const departments = uniqueByLowerCase([
      ...(Array.isArray(raw.departments) ? raw.departments : []),
      ...normalizedCourses.map((c) => c.department),
    ]);

    return {
      departments,
      hero: {
        ...defaultCoursesPageData.hero,
        ...(raw.hero || {}),
        stats: Array.isArray(raw.hero?.stats)
          ? raw.hero.stats
          : defaultCoursesPageData.hero.stats,
      },
      catalogSection: {
        ...defaultCoursesPageData.catalogSection,
        ...(raw.catalogSection || {}),
      },
      comparator: {
        ...defaultCoursesPageData.comparator,
        ...(raw.comparator || {}),
      },
      courses: normalizedCourses,
      seo: {
        metaTitle:
          raw.seo?.metaTitle ||
          "Academic Programmes & Courses | Degree Catalog",
        metaDescription:
          raw.seo?.metaDescription ||
          "Explore accredited Undergraduate and Postgraduate programmes, year-by-year curriculum modules, and side-by-side degree comparisons.",
      },
    };
  }, []);

  const [formData, setFormData] = React.useState(() =>
    buildMergedState(initialData),
  );
  const [activeTab, setActiveTab] = React.useState("courses");
  const [saving, setSaving] = React.useState(false);
  const [saveBanner, setSaveBanner] = React.useState("");
  const [manualSlugs, setManualSlugs] = React.useState({});
  const [departmentFilter, setDepartmentFilter] = React.useState("All");
  const [newDepartmentName, setNewDepartmentName] = React.useState("");
  const [departmentError, setDepartmentError] = React.useState("");

  const visibleCourses = React.useMemo(
    () =>
      formData.courses
        .map((course, idx) => ({ course, idx }))
        .filter(({ course }) => {
          if (departmentFilter === "All") return true;
          const dept = String(course.department || course.school || "")
            .trim()
            .toLowerCase();
          return dept === departmentFilter.toLowerCase();
        }),
    [formData.courses, departmentFilter],
  );

  const addDepartment = () => {
    const name = newDepartmentName.trim();
    if (!name) {
      setDepartmentError("Enter a department name.");
      return;
    }
    if (
      formData.departments.some(
        (item) => item.toLowerCase() === name.toLowerCase(),
      )
    ) {
      setDepartmentError(`"${name}" already exists.`);
      return;
    }
    setFormData((prev) => ({
      ...prev,
      departments: [...prev.departments, name],
    }));
    setNewDepartmentName("");
    setDepartmentError("");
  };

  const removeDepartment = (name) => {
    const inUse = formData.courses.filter(
      (course) =>
        String(course.department || course.school || "")
          .trim()
          .toLowerCase() === name.toLowerCase(),
    ).length;
    if (inUse > 0) {
      setDepartmentError(
        `Cannot remove "${name}" because ${inUse} programme${inUse === 1 ? "" : "s"} use it. Move or delete those programmes first.`,
      );
      return;
    }
    setFormData((prev) => ({
      ...prev,
      departments: prev.departments.filter(
        (item) => item.toLowerCase() !== name.toLowerCase(),
      ),
    }));
    if (departmentFilter.toLowerCase() === name.toLowerCase()) {
      setDepartmentFilter("All");
    }
    setDepartmentError("");
  };

  const updateCourse = (idx, patch) => {
    setFormData((prev) => ({
      ...prev,
      courses: prev.courses.map((c, i) => (i === idx ? { ...c, ...patch } : c)),
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    setSaveBanner("");
    try {
      const res = await fetch(`${API_BASE_URL}/pages/courses`, {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (!res.ok) throw new Error("API offline");
      setSaveBanner(
        "Departments, programmes & completion years published to MongoDB.",
      );
    } catch {
      if (typeof window !== "undefined") {
        window.localStorage.setItem(
          "institutional_cms_courses_draft",
          JSON.stringify(formData),
        );
      }
      setSaveBanner("Saved locally (connect Express backend to sync live).");
    } finally {
      setSaving(false);
      setTimeout(() => setSaveBanner(""), 4500);
    }
  };

  const handleReset = () => {
    setFormData(buildMergedState({}));
    setManualSlugs({});
    setDepartmentFilter("All");
    setNewDepartmentName("");
    setDepartmentError("");
    setSaveBanner("Reset to default institutional courses & curriculum.");
    setTimeout(() => setSaveBanner(""), 3500);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Top Action Header */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-border/80 bg-card/90 p-5 shadow-xs sm:p-6 lg:flex-row lg:items-center">
        <div>
          <div className="mb-1.5 inline-flex items-center gap-1.5 rounded-full border border-amber-500/35 bg-amber-500/10 px-3 py-0.5 text-[11px] font-bold tracking-widest text-amber-600 uppercase dark:text-amber-400">
            <BookOpen className="h-3 w-3" />
            <span>Route: /courses & Portal Sync</span>
          </div>
          <h1 className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
            Departments, Programmes & Curriculum Editor
          </h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Define Departments (e.g. Engineering, IT, Management), Programmes,
            completion duration in years, term system (Semester, Trimester,
            Quarter, Yearly), and per-term subjects with individual credit
            scores. Changes sync live to Signup and Student Portals.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleReset}
            className="rounded-full text-xs"
          >
            <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
            <span>Reset Defaults</span>
          </Button>

          <Button
            asChild
            variant="outline"
            size="sm"
            className="rounded-full text-xs"
          >
            <Link href="/courses" target="_blank">
              <span>Preview /courses</span>
              <ArrowUpRight className="ml-1 h-3.5 w-3.5 text-amber-500" />
            </Link>
          </Button>

          <Button
            type="button"
            size="sm"
            disabled={saving}
            onClick={handleSave}
            className="rounded-full bg-amber-500 px-5 text-xs font-semibold text-slate-950 hover:bg-amber-400"
          >
            <Save className="mr-1.5 h-3.5 w-3.5" />
            <span>{saving ? "Publishing..." : "Save & Publish"}</span>
          </Button>
        </div>
      </div>

      {/* Status Toast */}
      {saveBanner && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
          <span>{saveBanner}</span>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 rounded-2xl border border-border/80 bg-card/80 p-2.5">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`cursor-pointer rounded-xl px-3.5 py-2 text-xs font-semibold transition-all ${
                isActive
                  ? "bg-amber-500 text-slate-950 shadow-xs"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Active Editor Panel */}
      <div className="rounded-3xl border border-border/80 bg-card/90 p-5 shadow-xs sm:p-7">
        {activeTab === "courses" && (
          <>
            <div className="mb-6 space-y-3 rounded-2xl border border-border/80 bg-background/50 p-4">
              <div>
                <h3 className="text-sm font-bold tracking-tight text-foreground">
                  Departments ({formData.departments.length})
                </h3>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Only these departments appear in the programme Department
                  dropdown, /signup, /courses, and account forms.
                </p>
              </div>

              {formData.departments.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  No departments yet. Add one below.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {formData.departments.map((dept) => {
                    const courseCount = formData.courses.filter(
                      (course) =>
                        String(course.department || course.school || "")
                          .trim()
                          .toLowerCase() === dept.toLowerCase(),
                    ).length;
                    return (
                      <span
                        key={dept}
                        className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/35 bg-amber-500/10 py-1 pr-1 pl-3 text-xs font-semibold text-foreground"
                      >
                        <span>{dept}</span>
                        <span className="text-[10px] font-medium text-muted-foreground">
                          ({courseCount})
                        </span>
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          onClick={() => removeDepartment(dept)}
                          title={`Remove ${dept}`}
                          className="h-6 w-6 rounded-full text-destructive hover:bg-destructive/10"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </span>
                    );
                  })}
                </div>
              )}

              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  className={inputCls}
                  placeholder="e.g. Engineering, IT, Management"
                  value={newDepartmentName}
                  onChange={(e) => {
                    setNewDepartmentName(e.target.value);
                    if (departmentError) setDepartmentError("");
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addDepartment();
                    }
                  }}
                />
                <Button
                  type="button"
                  size="sm"
                  onClick={addDepartment}
                  className="shrink-0 rounded-full bg-amber-500 px-4 text-xs font-semibold text-slate-950 hover:bg-amber-400"
                >
                  <Plus className="mr-1 h-3.5 w-3.5" />
                  <span>Add Department</span>
                </Button>
              </div>

              {departmentError && (
                <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive">
                  {departmentError}
                </p>
              )}
            </div>

            <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div className="w-full sm:max-w-xs">
                <Field label="Filter Programmes by Department">
                  <select
                    className={inputCls}
                    value={departmentFilter}
                    onChange={(e) => setDepartmentFilter(e.target.value)}
                  >
                    <option value="All">All Departments</option>
                    {formData.departments.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>
              <p className="text-xs text-muted-foreground">
                Showing {visibleCourses.length} of {formData.courses.length}{" "}
                programmes
              </p>
            </div>

            <AdminRepeaterList
              title="Academic Programmes & Departments"
              subtitle="Each programme belongs to a configured department. Completion Years & Terms Per Year dynamically build Semesters, Trimesters, or Quarters."
              addLabel="Add Programme"
              items={visibleCourses}
              onAdd={() => {
                const defaultYears = 4;
                const defaultPerYear = 2;
                const defaultLabel = "Semester";
                setFormData((prev) => {
                  const defaultDepartment = (
                    departmentFilter !== "All"
                      ? departmentFilter
                      : prev.departments[0] || "General"
                  ).trim();
                  const departments = prev.departments.some(
                    (item) =>
                      item.toLowerCase() === defaultDepartment.toLowerCase(),
                  )
                    ? prev.departments
                    : [...prev.departments, defaultDepartment];
                  return {
                    ...prev,
                    departments,
                    courses: [
                      ...prev.courses,
                      {
                        id: `course-${Date.now()}`,
                        enabled: true,
                        featured: false,
                        code: "BE-COMP",
                        slug: "",
                        department: defaultDepartment,
                        school: defaultDepartment,
                    level: "Undergraduate",
                    title:
                      "Bachelor of Engineering (BE) in Computer Engineering",
                    awardingBody: "Affiliated University",
                    durationYears: defaultYears,
                    termsPerYear: defaultPerYear,
                    termLabel: defaultLabel,
                    duration: `${defaultYears} Years (${defaultYears * defaultPerYear} ${defaultLabel}s)`,
                    credits: "480 Credits",
                    mode: "On-Campus",
                    intake: "September / March",
                    applyLink: "/contact",
                    summary:
                      "Describe the academic vision, practical labs, and graduate outcomes of this programme.",
                    highlights: [
                      "Industry-aligned curriculum with live capstone projects",
                      "Dedicated laboratory and cloud infrastructure access",
                    ],
                    semesters: normalizeCurriculumByYear(
                      [
                        {
                          year: "Year 1 • Core Foundations",
                          terms: [
                            {
                              semester: "Semester 1",
                              modules: [
                                {
                                  title: "Engineering Mathematics & Physics",
                                  credits: "15",
                                },
                                {
                                  title: "Programming & Problem Solving",
                                  credits: "15",
                                },
                              ],
                            },
                            {
                              semester: "Semester 2",
                              modules: [],
                            },
                          ],
                        },
                      ],
                      defaultYears,
                      defaultPerYear,
                      defaultLabel,
                    ),
                    entryRequirements: [
                      "Grade 12 / A-Levels or equivalent with minimum GPA 2.6",
                      "Entrance assessment and academic interview",
                    ],
                    careers: ["Software Engineer", "Systems Architect"],
                  },
                ],
                  };
                });
            }}
            onRemove={(listIdx) => {
              const target = visibleCourses[listIdx];
              if (!target) return;
              setFormData((prev) => ({
                ...prev,
                courses: prev.courses.filter((_, i) => i !== target.idx),
              }));
            }}
            onMove={(from, to) => {
              if (departmentFilter !== "All") return;
              setFormData((prev) => ({
                ...prev,
                courses: moveArrayItem(prev.courses, from, to),
              }));
            }}
            getItemTitle={({ course: c, idx }) =>
              `#${idx + 1} • ${c.title || "Untitled Programme"} ${c.enabled === false ? "(Hidden)" : ""}`
            }
            getItemSubtitle={({ course: c }) => {
              const yrs = parseDurationYears(c);
              const perYr = Math.max(
                1,
                Math.min(6, Number(c.termsPerYear) || 2),
              );
              const lbl =
                String(c.termLabel || "Semester").trim() || "Semester";
              const total = yrs * perYr;
              return [
                c.code,
                c.department || c.school,
                `${yrs} ${yrs === 1 ? "Year" : "Years"} (${total} ${lbl}${total === 1 ? "" : "s"})`,
              ]
                .filter(Boolean)
                .join(" • ");
            }}
            renderBody={({ course, idx }) => {
              const semesters = Array.isArray(course.semesters)
                ? course.semesters
                : [];
              const deptValue = course.department || course.school || "";
              const yearsValue = parseDurationYears(course);
              const termsPerYearValue = Math.max(
                1,
                Math.min(6, Number(course.termsPerYear) || 2),
              );
              const termLabelValue =
                String(course.termLabel || "Semester").trim() || "Semester";
              const deptOptions = uniqueByLowerCase([
                ...(formData.departments || []),
                deptValue,
              ]);

              return (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center gap-6 rounded-xl border border-border/70 bg-background/60 px-4 py-3">
                    <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-foreground">
                      <input
                        type="checkbox"
                        checked={course.enabled !== false}
                        onChange={(e) =>
                          updateCourse(idx, { enabled: e.target.checked })
                        }
                        className="h-4 w-4 rounded accent-amber-500"
                      />
                      {course.enabled !== false ? (
                        <Eye className="h-3.5 w-3.5 text-emerald-500" />
                      ) : (
                        <EyeOff className="h-3.5 w-3.5 text-muted-foreground" />
                      )}
                      <span>
                        Published on /courses, Signup & Student Portal
                      </span>
                    </label>

                    <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-foreground">
                      <input
                        type="checkbox"
                        checked={Boolean(course.featured)}
                        onChange={(e) =>
                          updateCourse(idx, { featured: e.target.checked })
                        }
                        className="h-4 w-4 rounded accent-amber-500"
                      />
                      <Star className="h-3.5 w-3.5 text-amber-500" />
                      <span>Mark as Popular Highlight</span>
                    </label>
                  </div>

                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="sm:col-span-2">
                      <Field label="Programme / Degree Title *">
                        <input
                          className={inputCls}
                          placeholder="e.g. Bachelor of Engineering (BE) in Computer Engineering"
                          value={course.title || ""}
                          onChange={(e) => {
                            const nextTitle = e.target.value;
                            const courseKey = course.id || idx;
                            const shouldAutoSlug =
                              !manualSlugs[courseKey] &&
                              (!course.slug ||
                                course.slug === slugify(course.title) ||
                                course.slug ===
                                  "bachelor-of-computer-engineering");

                            updateCourse(idx, {
                              title: nextTitle,
                              ...(shouldAutoSlug
                                ? { slug: slugify(nextTitle) }
                                : {}),
                            });
                          }}
                        />
                      </Field>
                    </div>

                    <Field label="Programme Code">
                      <input
                        className={inputCls}
                        placeholder="e.g. BE-COMP"
                        value={course.code || ""}
                        onChange={(e) =>
                          updateCourse(idx, { code: e.target.value })
                        }
                      />
                    </Field>

                    <Field label="Study Level">
                      <select
                        className={inputCls}
                        value={course.level || "Undergraduate"}
                        onChange={(e) =>
                          updateCourse(idx, { level: e.target.value })
                        }
                      >
                        <option value="Undergraduate">Undergraduate</option>
                        <option value="Postgraduate">Postgraduate</option>
                        <option value="Diploma / Foundation">
                          Diploma / Foundation
                        </option>
                      </select>
                    </Field>

                    <Field label="Department (from configured departments) *">
                      <select
                        className={inputCls}
                        value={deptValue}
                        onChange={(e) =>
                          updateCourse(idx, {
                            department: e.target.value,
                            school: e.target.value,
                          })
                        }
                      >
                        {deptOptions.map((dept) => (
                          <option key={dept} value={dept}>
                            {dept}
                          </option>
                        ))}
                      </select>
                    </Field>

                    <Field label="Completion Duration (Years) *">
                      <select
                        className={inputCls}
                        value={yearsValue}
                        onChange={(e) => {
                          const yrs = Number(e.target.value) || 4;
                          const total = yrs * termsPerYearValue;
                          updateCourse(idx, {
                            durationYears: yrs,
                            duration: `${yrs} ${yrs === 1 ? "Year" : "Years"} (${total} ${termLabelValue}${total === 1 ? "" : "s"})`,
                            semesters: normalizeCurriculumByYear(
                              course.semesters,
                              yrs,
                              termsPerYearValue,
                              termLabelValue,
                            ),
                          });
                        }}
                      >
                        {[1, 2, 3, 4, 5, 6].map((yr) => (
                          <option key={yr} value={yr}>
                            {yr} {yr === 1 ? "Year" : "Years"} (
                            {yr * termsPerYearValue} {termLabelValue}
                            {yr * termsPerYearValue === 1 ? "" : "s"})
                          </option>
                        ))}
                      </select>
                    </Field>

                    <Field label="Term System (e.g. Semester / Trimester)">
                      <select
                        className={inputCls}
                        value={termLabelValue}
                        onChange={(e) => {
                          const nextLabel = e.target.value;
                          const suggestedPerYear =
                            nextLabel === "Trimester"
                              ? 3
                              : nextLabel === "Quarter"
                                ? 4
                                : nextLabel === "Yearly"
                                  ? 1
                                  : 2;
                          const total = yearsValue * suggestedPerYear;
                          updateCourse(idx, {
                            termLabel: nextLabel,
                            termsPerYear: suggestedPerYear,
                            duration: `${yearsValue} ${yearsValue === 1 ? "Year" : "Years"} (${total} ${nextLabel}${total === 1 ? "" : "s"})`,
                          });
                        }}
                      >
                        <option value="Semester">
                          Semester (default 2/yr)
                        </option>
                        <option value="Trimester">
                          Trimester (default 3/yr)
                        </option>
                        <option value="Quarter">Quarter (default 4/yr)</option>
                        <option value="Yearly">Yearly (1/yr)</option>
                      </select>
                    </Field>

                    <Field label="Terms Per Year (Admin Control)">
                      <input
                        type="number"
                        min={1}
                        max={6}
                        className={inputCls}
                        value={termsPerYearValue}
                        onChange={(e) => {
                          const perYr = Math.max(
                            1,
                            Math.min(6, Number(e.target.value) || 2),
                          );
                          const total = yearsValue * perYr;
                          updateCourse(idx, {
                            termsPerYear: perYr,
                            duration: `${yearsValue} ${yearsValue === 1 ? "Year" : "Years"} (${total} ${termLabelValue}${total === 1 ? "" : "s"})`,
                          });
                        }}
                      />
                    </Field>

                    <Field label="Duration Display Label">
                      <input
                        className={inputCls}
                        placeholder="e.g. 4 Years (8 Semesters)"
                        value={course.duration || ""}
                        onChange={(e) =>
                          updateCourse(idx, { duration: e.target.value })
                        }
                      />
                    </Field>

                    <Field label="Awarding University / Body">
                      <input
                        className={inputCls}
                        value={course.awardingBody || ""}
                        onChange={(e) =>
                          updateCourse(idx, { awardingBody: e.target.value })
                        }
                      />
                    </Field>

                    <Field label="Credit Load">
                      <input
                        className={inputCls}
                        placeholder="e.g. 360 Credits"
                        value={course.credits || ""}
                        onChange={(e) =>
                          updateCourse(idx, { credits: e.target.value })
                        }
                      />
                    </Field>

                    <Field label="Delivery Mode">
                      <input
                        className={inputCls}
                        placeholder="e.g. On-Campus"
                        value={course.mode || ""}
                        onChange={(e) =>
                          updateCourse(idx, { mode: e.target.value })
                        }
                      />
                    </Field>

                    <Field label="Intake Windows">
                      <input
                        className={inputCls}
                        placeholder="e.g. September / January"
                        value={course.intake || ""}
                        onChange={(e) =>
                          updateCourse(idx, { intake: e.target.value })
                        }
                      />
                    </Field>

                    <Field label="URL Slug">
                      <div className="flex items-center gap-2">
                        <input
                          className={inputCls}
                          placeholder="auto-generated-from-title"
                          value={course.slug || ""}
                          onChange={(e) => {
                            const courseKey = course.id || idx;
                            setManualSlugs((prev) => ({
                              ...prev,
                              [courseKey]: true,
                            }));
                            updateCourse(idx, {
                              slug: slugify(e.target.value),
                            });
                          }}
                        />
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          title="Generate slug from title"
                          onClick={() => {
                            const courseKey = course.id || idx;
                            setManualSlugs((prev) => ({
                              ...prev,
                              [courseKey]: false,
                            }));
                            updateCourse(idx, {
                              slug: slugify(course.title || ""),
                            });
                          }}
                          className="h-9 shrink-0 rounded-xl border-amber-500/40 px-3 text-[11px] hover:bg-amber-500/10"
                        >
                          Sync
                        </Button>
                      </div>
                    </Field>
                  </div>

                  <Field label="Programme Overview Summary">
                    <textarea
                      rows={3}
                      className={inputCls}
                      value={course.summary || ""}
                      onChange={(e) =>
                        updateCourse(idx, { summary: e.target.value })
                      }
                    />
                  </Field>

                  <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                    <StringListEditor
                      title="Key Highlights"
                      addLabel="Add"
                      placeholder="e.g. AWS Academy Cloud Labs"
                      items={course.highlights || []}
                      onChange={(highlights) =>
                        updateCourse(idx, { highlights })
                      }
                    />

                    <StringListEditor
                      title="Entry Requirements"
                      addLabel="Add"
                      placeholder="e.g. Minimum GPA 2.6 in +2"
                      items={course.entryRequirements || []}
                      onChange={(entryRequirements) =>
                        updateCourse(idx, { entryRequirements })
                      }
                    />

                    <StringListEditor
                      title="Career Pathways"
                      addLabel="Add"
                      placeholder="e.g. Cloud Security Architect"
                      items={course.careers || []}
                      onChange={(careers) => updateCourse(idx, { careers })}
                    />
                  </div>

                  <div className="rounded-2xl border border-amber-500/30 bg-background/50 p-4">
                    <AdminRepeaterList
                      compact
                      title={`Curriculum & Core Modules (Year → ${termLabelValue}s Synced Everywhere)`}
                      subtitle={`Add, rename, or remove ${termLabelValue.toLowerCase()}s inside any year and assign individual credits to each subject.`}
                      addLabel="Add Academic Year"
                      items={semesters}
                      onAdd={() => {
                        const nextYearNum = semesters.length + 1;
                        const existingTermCount = semesters.reduce(
                          (sum, s) =>
                            sum +
                            (Array.isArray(s.terms)
                              ? s.terms.length
                              : termsPerYearValue),
                          0,
                        );
                        const newTerms = Array.from(
                          { length: termsPerYearValue },
                          (_, tIdx) => ({
                            semester: `${termLabelValue} ${existingTermCount + tIdx + 1}`,
                            modules: [],
                          }),
                        );
                        updateCourse(idx, {
                          durationYears: Math.max(yearsValue, nextYearNum),
                          semesters: [
                            ...semesters,
                            {
                              year: `Year ${nextYearNum} • Core Curriculum`,
                              terms: newTerms,
                            },
                          ],
                        });
                      }}
                      onRemove={(sIdx) =>
                        updateCourse(idx, {
                          semesters: semesters.filter((_, i) => i !== sIdx),
                        })
                      }
                      onMove={(from, to) =>
                        updateCourse(idx, {
                          semesters: moveArrayItem(semesters, from, to),
                        })
                      }
                      getItemTitle={(sem, sIdx) => {
                        const totalMods = Array.isArray(sem.terms)
                          ? sem.terms.reduce(
                              (sum, t) => sum + (t.modules?.length || 0),
                              0,
                            )
                          : (sem.modules || []).length;
                        const totalCredits = Array.isArray(sem.terms)
                          ? sem.terms.reduce(
                              (sum, t) =>
                                sum + getTermTotalCredits(t.modules || []),
                              0,
                            )
                          : getTermTotalCredits(sem.modules || []);
                        const termCount = Array.isArray(sem.terms)
                          ? sem.terms.length
                          : termsPerYearValue;
                        return `Year #${sIdx + 1} • ${sem.year || "Untitled Year"} (${termCount} ${termLabelValue}${termCount === 1 ? "" : "s"}, ${totalMods} subjects${totalCredits > 0 ? `, ${totalCredits} Cr` : ""})`;
                      }}
                      renderBody={(sem, sIdx) => {
                        const yearNum = sIdx + 1;
                        const terms = Array.isArray(sem.terms) ? sem.terms : [];

                        return (
                          <div className="space-y-4">
                            <div className="flex flex-wrap items-end justify-between gap-3">
                              <div className="min-w-[220px] flex-1">
                                <Field label={`Year ${yearNum} Heading`}>
                                  <input
                                    className={inputCls}
                                    placeholder={`e.g. Year ${yearNum} • Foundations`}
                                    value={sem.year || ""}
                                    onChange={(e) =>
                                      updateCourse(idx, {
                                        semesters: semesters.map((item, i) =>
                                          i === sIdx
                                            ? { ...item, year: e.target.value }
                                            : item,
                                        ),
                                      })
                                    }
                                  />
                                </Field>
                              </div>

                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() =>
                                  updateCourse(idx, {
                                    semesters: semesters.map((item, i) => {
                                      if (i !== sIdx) return item;
                                      const nextTerms = [
                                        ...terms,
                                        {
                                          semester: `${termLabelValue} ${terms.length + 1}`,
                                          modules: [],
                                        },
                                      ];
                                      return { ...item, terms: nextTerms };
                                    }),
                                  })
                                }
                                className="rounded-full border-amber-500/40 text-xs hover:bg-amber-500/10"
                              >
                                <Plus className="mr-1 h-3.5 w-3.5 text-amber-500" />
                                <span>Add {termLabelValue}</span>
                              </Button>
                            </div>

                            {terms.length === 0 ? (
                              <p className="rounded-xl border border-dashed border-border/70 p-4 text-center text-xs text-muted-foreground">
                                No {termLabelValue.toLowerCase()}s added for
                                Year {yearNum}. Click &ldquo;Add{" "}
                                {termLabelValue}&rdquo; above.
                              </p>
                            ) : (
                              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                                {terms.map((term, tIdx) => (
                                  <div key={tIdx} className="space-y-2">
                                    <div className="flex items-center gap-2">
                                      <input
                                        className={inputCls}
                                        placeholder={`${termLabelValue} ${tIdx + 1}`}
                                        value={term.semester || ""}
                                        onChange={(e) =>
                                          updateCourse(idx, {
                                            semesters: semesters.map(
                                              (item, i) => {
                                                if (i !== sIdx) return item;
                                                const nextTerms = terms.map(
                                                  (t, ti) =>
                                                    ti === tIdx
                                                      ? {
                                                          ...t,
                                                          semester:
                                                            e.target.value,
                                                        }
                                                      : t,
                                                );
                                                return {
                                                  ...item,
                                                  terms: nextTerms,
                                                };
                                              },
                                            ),
                                          })
                                        }
                                      />
                                      <Button
                                        type="button"
                                        size="icon"
                                        variant="ghost"
                                        onClick={() =>
                                          updateCourse(idx, {
                                            semesters: semesters.map(
                                              (item, i) => {
                                                if (i !== sIdx) return item;
                                                return {
                                                  ...item,
                                                  terms: terms.filter(
                                                    (_, ti) => ti !== tIdx,
                                                  ),
                                                };
                                              },
                                            ),
                                          })
                                        }
                                        className="h-9 w-9 shrink-0 text-destructive hover:bg-destructive/10"
                                        title={`Remove ${term.semester || termLabelValue}`}
                                      >
                                        <Trash2 className="h-4 w-4" />
                                      </Button>
                                    </div>

                                    <ModuleListEditor
                                      title={
                                        term.semester ||
                                        `${termLabelValue} ${tIdx + 1}`
                                      }
                                      addLabel="Add Subject"
                                      placeholder="e.g. Distributed Systems & Cloud Architecture"
                                      items={term.modules || []}
                                      onChange={(modules) =>
                                        updateCourse(idx, {
                                          semesters: semesters.map(
                                            (item, i) => {
                                              if (i !== sIdx) return item;
                                              const nextTerms = terms.map(
                                                (t, ti) =>
                                                  ti === tIdx
                                                    ? { ...t, modules }
                                                    : t,
                                              );
                                              return {
                                                ...item,
                                                terms: nextTerms,
                                              };
                                            },
                                          ),
                                        })
                                      }
                                    />
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      }}
                    />
                  </div>
                </div>
              );
            }}
            />
          </>
        )}

        {activeTab === "hero" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Field label="Top Orbit Eyebrow">
                <input
                  className={inputCls}
                  value={formData.hero?.eyebrow || ""}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      hero: { ...prev.hero, eyebrow: e.target.value },
                    }))
                  }
                />
              </Field>
              <Field label="Title Prefix">
                <input
                  className={inputCls}
                  value={formData.hero?.titlePrefix || ""}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      hero: { ...prev.hero, titlePrefix: e.target.value },
                    }))
                  }
                />
              </Field>
              <Field label="Title Highlight">
                <input
                  className={inputCls}
                  value={formData.hero?.titleHighlight || ""}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      hero: { ...prev.hero, titleHighlight: e.target.value },
                    }))
                  }
                />
              </Field>
            </div>

            <Field label="Hero Subtitle">
              <textarea
                rows={3}
                className={inputCls}
                value={formData.hero?.subtitle || ""}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    hero: { ...prev.hero, subtitle: e.target.value },
                  }))
                }
              />
            </Field>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Field label="Primary CTA Label (Scrolls to Catalog)">
                <input
                  className={inputCls}
                  value={formData.hero?.primaryCtaLabel || ""}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      hero: { ...prev.hero, primaryCtaLabel: e.target.value },
                    }))
                  }
                />
              </Field>
              <Field label="Secondary CTA Label (Scrolls to Comparator)">
                <input
                  className={inputCls}
                  value={formData.hero?.secondaryCtaLabel || ""}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      hero: {
                        ...prev.hero,
                        secondaryCtaLabel: e.target.value,
                      },
                    }))
                  }
                />
              </Field>
              <Field label="Bottom Scroll Hint">
                <input
                  className={inputCls}
                  value={formData.hero?.scrollHint || ""}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      hero: { ...prev.hero, scrollHint: e.target.value },
                    }))
                  }
                />
              </Field>
            </div>

            <div className="border-t border-border/70 pt-4">
              <AdminRepeaterList
                title="Hero Academic Telemetry Strip (3 Cards Recommended)"
                addLabel="Add Telemetry Stat"
                items={formData.hero?.stats || []}
                onAdd={() =>
                  setFormData((prev) => ({
                    ...prev,
                    hero: {
                      ...prev.hero,
                      stats: [
                        ...(prev.hero?.stats || []),
                        {
                          id: `stat-${Date.now()}`,
                          value: "100%",
                          label: "Accredited Honours Track",
                        },
                      ],
                    },
                  }))
                }
                onRemove={(idx) =>
                  setFormData((prev) => ({
                    ...prev,
                    hero: {
                      ...prev.hero,
                      stats: (prev.hero?.stats || []).filter(
                        (_, i) => i !== idx,
                      ),
                    },
                  }))
                }
                onMove={(from, to) =>
                  setFormData((prev) => ({
                    ...prev,
                    hero: {
                      ...prev.hero,
                      stats: moveArrayItem(prev.hero?.stats || [], from, to),
                    },
                  }))
                }
                getItemTitle={(st, idx) =>
                  `Stat #${idx + 1} • ${st.value || ""} — ${st.label || ""}`
                }
                renderBody={(st, idx) => (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <Field label="Metric Value">
                      <input
                        className={inputCls}
                        value={st.value || ""}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            hero: {
                              ...prev.hero,
                              stats: (prev.hero?.stats || []).map((item, i) =>
                                i === idx
                                  ? { ...item, value: e.target.value }
                                  : item,
                              ),
                            },
                          }))
                        }
                      />
                    </Field>
                    <Field label="Metric Label">
                      <input
                        className={inputCls}
                        value={st.label || ""}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            hero: {
                              ...prev.hero,
                              stats: (prev.hero?.stats || []).map((item, i) =>
                                i === idx
                                  ? { ...item, label: e.target.value }
                                  : item,
                              ),
                            },
                          }))
                        }
                      />
                    </Field>
                  </div>
                )}
              />
            </div>
          </div>
        )}

        {activeTab === "sections" && (
          <div className="space-y-8">
            <div className="space-y-4 rounded-2xl border border-border/80 bg-background/50 p-5">
              <h4 className="text-xs font-bold tracking-wider text-amber-500 uppercase">
                Programme Catalog Section Header
              </h4>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Eyebrow">
                  <input
                    className={inputCls}
                    value={formData.catalogSection?.eyebrow || ""}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        catalogSection: {
                          ...prev.catalogSection,
                          eyebrow: e.target.value,
                        },
                      }))
                    }
                  />
                </Field>
                <Field label="Heading">
                  <input
                    className={inputCls}
                    value={formData.catalogSection?.title || ""}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        catalogSection: {
                          ...prev.catalogSection,
                          title: e.target.value,
                        },
                      }))
                    }
                  />
                </Field>
              </div>
              <Field label="Subtitle">
                <textarea
                  rows={2}
                  className={inputCls}
                  value={formData.catalogSection?.subtitle || ""}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      catalogSection: {
                        ...prev.catalogSection,
                        subtitle: e.target.value,
                      },
                    }))
                  }
                />
              </Field>
            </div>

            <div className="space-y-4 rounded-2xl border border-border/80 bg-background/50 p-5">
              <h4 className="text-xs font-bold tracking-wider text-amber-500 uppercase">
                Side-by-Side Degree Comparator Header
              </h4>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Eyebrow">
                  <input
                    className={inputCls}
                    value={formData.comparator?.eyebrow || ""}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        comparator: {
                          ...prev.comparator,
                          eyebrow: e.target.value,
                        },
                      }))
                    }
                  />
                </Field>
                <Field label="Heading">
                  <input
                    className={inputCls}
                    value={formData.comparator?.title || ""}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        comparator: {
                          ...prev.comparator,
                          title: e.target.value,
                        },
                      }))
                    }
                  />
                </Field>
              </div>
              <Field label="Subtitle">
                <textarea
                  rows={2}
                  className={inputCls}
                  value={formData.comparator?.subtitle || ""}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      comparator: {
                        ...prev.comparator,
                        subtitle: e.target.value,
                      },
                    }))
                  }
                />
              </Field>
            </div>
          </div>
        )}

        {activeTab === "seo" && (
          <div className="space-y-4">
            <Field label="Meta Title">
              <input
                className={inputCls}
                value={formData.seo?.metaTitle || ""}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    seo: { ...prev.seo, metaTitle: e.target.value },
                  }))
                }
              />
            </Field>
            <Field label="Meta Description">
              <textarea
                rows={3}
                className={inputCls}
                value={formData.seo?.metaDescription || ""}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    seo: { ...prev.seo, metaDescription: e.target.value },
                  }))
                }
              />
            </Field>
          </div>
        )}
      </div>
    </div>
  );
}
