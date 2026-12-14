"use client";

import * as React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import AdminRepeaterList from "@/components/admin/AdminRepeaterList";
import { defaultCoursesPageData } from "@/lib/coursesFallbackData";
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

const RAW_API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
const API_BASE_URL = RAW_API_BASE.endsWith("/api")
  ? RAW_API_BASE
  : `${RAW_API_BASE}/api`;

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

const TABS = [
  { id: "courses", label: "1. Programmes & Curriculum" },
  { id: "hero", label: "2. Courses Hero" },
  { id: "sections", label: "3. Catalog & Comparator Headers" },
  { id: "seo", label: "4. Page SEO" },
];

export default function CoursesPageEditorClient({ initialData = {} }) {
  const buildMergedState = React.useCallback(
    (raw = {}) => ({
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
      courses: Array.isArray(raw.courses)
        ? raw.courses
        : defaultCoursesPageData.courses,
      seo: {
        metaTitle:
          raw.seo?.metaTitle ||
          "Academic Programmes & Courses | Degree Catalog",
        metaDescription:
          raw.seo?.metaDescription ||
          "Explore accredited Undergraduate and Postgraduate programmes, year-by-year curriculum modules, and side-by-side degree comparisons.",
      },
    }),
    [],
  );

  const [formData, setFormData] = React.useState(() =>
    buildMergedState(initialData),
  );
  const [activeTab, setActiveTab] = React.useState("courses");
  const [saving, setSaving] = React.useState(false);
  const [saveBanner, setSaveBanner] = React.useState("");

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
      const token =
        typeof window !== "undefined"
          ? window.localStorage.getItem("institutional_admin_token")
          : null;

      const res = await fetch(`${API_BASE_URL}/pages/courses`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(formData),
      });
      if (!res.ok) throw new Error("API offline");
      setSaveBanner("Courses & curriculum changes published to MongoDB.");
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
            <span>Route: /courses</span>
          </div>
          <h1 className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
            Courses & Curriculum Editor
          </h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Manage degree programmes, year-by-year curriculum modules, entry
            requirements, and comparator headers.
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
          <AdminRepeaterList
            title="Academic Degree Programmes"
            subtitle="Distinct School names automatically create filter tabs in the public catalog. Clicking 'Curriculum' on any card opens its year-by-year modules."
            addLabel="Add Degree Programme"
            items={formData.courses}
            onAdd={() =>
              setFormData((prev) => ({
                ...prev,
                courses: [
                  ...prev.courses,
                  {
                    id: `course-${Date.now()}`,
                    enabled: true,
                    featured: false,
                    code: "BSC-NEW",
                    slug: "new-degree-programme",
                    school: "School of Computing",
                    level: "Undergraduate",
                    title: "BSc (Hons) New Degree Programme",
                    awardingBody: "Partner University Dual Award",
                    duration: "3 Years Full-Time",
                    credits: "360 Credits",
                    mode: "On-Campus",
                    intake: "September / January",
                    applyLink: "/contact",
                    summary:
                      "Describe the academic vision, practical labs, and graduate outcomes of this degree.",
                    highlights: [
                      "Industry-aligned curriculum with live capstone projects",
                      "Dedicated laboratory and cloud infrastructure access",
                    ],
                    semesters: [
                      {
                        year: "Year 1 • Core Foundations",
                        modules: [
                          "Foundations of Computing & Systems",
                          "Programming & Problem Solving",
                        ],
                      },
                    ],
                    entryRequirements: [
                      "Grade 12 / A-Levels or equivalent with minimum GPA 2.6",
                      "English proficiency or internal placement assessment",
                    ],
                    careers: ["Software Engineer", "Systems Analyst"],
                  },
                ],
              }))
            }
            onRemove={(idx) =>
              setFormData((prev) => ({
                ...prev,
                courses: prev.courses.filter((_, i) => i !== idx),
              }))
            }
            onMove={(from, to) =>
              setFormData((prev) => ({
                ...prev,
                courses: moveArrayItem(prev.courses, from, to),
              }))
            }
            getItemTitle={(c, idx) =>
              `#${idx + 1} • ${c.title || "Untitled Degree"} ${c.enabled === false ? "(Hidden)" : ""}`
            }
            getItemSubtitle={(c) =>
              [c.code, c.school, c.level, c.duration]
                .filter(Boolean)
                .join(" • ")
            }
            renderBody={(course, idx) => {
              const semesters = Array.isArray(course.semesters)
                ? course.semesters
                : [];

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
                      <span>Published on /courses & Comparator</span>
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
                      <Field label="Degree Title">
                        <input
                          className={inputCls}
                          value={course.title || ""}
                          onChange={(e) =>
                            updateCourse(idx, { title: e.target.value })
                          }
                        />
                      </Field>
                    </div>

                    <Field label="Programme Code">
                      <input
                        className={inputCls}
                        placeholder="e.g. BSC-CS"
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
                        <option value="Foundation / +2">Foundation / +2</option>
                      </select>
                    </Field>

                    <Field label="Academic School (Creates Filter Tab)">
                      <input
                        className={inputCls}
                        placeholder="e.g. School of Computing"
                        value={course.school || ""}
                        onChange={(e) =>
                          updateCourse(idx, { school: e.target.value })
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

                    <Field label="Duration">
                      <input
                        className={inputCls}
                        placeholder="e.g. 3 Years Full-Time"
                        value={course.duration || ""}
                        onChange={(e) =>
                          updateCourse(idx, { duration: e.target.value })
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

                    <Field label="Apply Button Route">
                      <input
                        className={inputCls}
                        placeholder="/contact"
                        value={course.applyLink || ""}
                        onChange={(e) =>
                          updateCourse(idx, { applyLink: e.target.value })
                        }
                      />
                    </Field>

                    <Field label="URL Slug">
                      <input
                        className={inputCls}
                        value={course.slug || ""}
                        onChange={(e) =>
                          updateCourse(idx, { slug: e.target.value })
                        }
                      />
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
                      title="Curriculum & Core Modules (Slide-Over Drawer)"
                      subtitle="Each block renders as a Year/Semester card inside the student Curriculum drawer."
                      addLabel="Add Academic Year / Semester"
                      items={semesters}
                      onAdd={() =>
                        updateCourse(idx, {
                          semesters: [
                            ...semesters,
                            {
                              year: `Year ${semesters.length + 1} • Core Modules`,
                              modules: ["New Core Module"],
                            },
                          ],
                        })
                      }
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
                      getItemTitle={(sem, sIdx) =>
                        `Block #${sIdx + 1} • ${sem.year || "Untitled Year"} (${(sem.modules || []).length} modules)`
                      }
                      renderBody={(sem, sIdx) => (
                        <div className="space-y-3">
                          <Field label="Year / Semester Heading">
                            <input
                              className={inputCls}
                              placeholder="e.g. Year 1 • Foundational Computing"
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

                          <StringListEditor
                            title="Core Modules in This Year"
                            addLabel="Add Module"
                            placeholder="e.g. Distributed Systems & Cloud Architecture"
                            items={sem.modules || []}
                            onChange={(modules) =>
                              updateCourse(idx, {
                                semesters: semesters.map((item, i) =>
                                  i === sIdx ? { ...item, modules } : item,
                                ),
                              })
                            }
                          />
                        </div>
                      )}
                    />
                  </div>
                </div>
              );
            }}
          />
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
