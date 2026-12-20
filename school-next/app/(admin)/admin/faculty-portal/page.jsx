"use client";

import * as React from "react";
import Link from "next/link";
import { API_BASE_URL, getStoredToken } from "@/lib/authSession";
import { Button } from "@/components/ui/button";
import {
  Loader2,
  Save,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Settings2,
  RotateCcw,
} from "lucide-react";

const DEFAULT_FACULTY_PORTAL_CMS = {
  portalTitlePrefix: "Faculty Portal —",
  departmentPrefix: "Department of",
  staffIdLabel: "Staff ID:",
  headerSubtitle:
    "Post & edit assignments, grade student PDFs (locking edits), record attendance & marks, and publish department notices.",
  logoutLabel: "Logout",
  kpiLabels: {
    students: "Department Students",
    assignments: "Active Assignments",
    pendingGrading: "Pending Grading",
    announcements: "Department Notices",
  },
  tabs: {
    assignments: "Assignments & Grading",
    academics: "Attendance & Marks",
    announcements: "Announcements",
  },
  assignmentsSection: {
    createHeading: "Post New Assignment",
    editHeading: "Edit Assignment",
    publishButton: "Publish Assignment",
    updateButton: "Update Assignment",
    gradeButton: "Grade & Lock",
    updateGradeButton: "Update Grade",
    emptySubmissionsText: "No student PDF submissions yet.",
  },
  academicsSection: {
    createHeading: "Record / Update Student Attendance & Marks",
    editHeading: "Edit Student Attendance & Marks",
    courseLabel: "Course",
    coursePlaceholder: "Select Course...",
    sectionLabel: "Section",
    sectionPlaceholder: "Select Section...",
    saveButton: "Save Academic Record",
    updateButton: "Update Academic Record",
    internalHint:
      "Internal evaluation is capped at 50% (25% Theory + 25% Practical if applicable, or 50% Theory only).",
  },
  announcementsSection: {
    createHeading: "Publish Department Announcement",
    editHeading: "Edit Department Announcement",
    publishButton: "Publish Notice",
    updateButton: "Update Notice",
    pinnedLabel: "PINNED",
  },
};

function mergeWithDefaults(incoming = {}) {
  return {
    ...DEFAULT_FACULTY_PORTAL_CMS,
    ...incoming,
    kpiLabels: {
      ...DEFAULT_FACULTY_PORTAL_CMS.kpiLabels,
      ...(incoming.kpiLabels || {}),
    },
    tabs: {
      ...DEFAULT_FACULTY_PORTAL_CMS.tabs,
      ...(incoming.tabs || {}),
    },
    assignmentsSection: {
      ...DEFAULT_FACULTY_PORTAL_CMS.assignmentsSection,
      ...(incoming.assignmentsSection || {}),
    },
    academicsSection: {
      ...DEFAULT_FACULTY_PORTAL_CMS.academicsSection,
      ...(incoming.academicsSection || {}),
    },
    announcementsSection: {
      ...DEFAULT_FACULTY_PORTAL_CMS.announcementsSection,
      ...(incoming.announcementsSection || {}),
    },
  };
}

function getAuthHeaders() {
  const token = getStoredToken();
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

function Field({
  label,
  value,
  onChange,
  multiline = false,
  placeholder = "",
}) {
  return (
    <div className="space-y-1.5">
      <label className="block text-[11px] font-bold tracking-wide text-muted-foreground uppercase">
        {label}
      </label>
      {multiline ? (
        <textarea
          rows={2}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full rounded-xl border border-border/80 bg-background px-3 py-2 text-xs text-foreground focus:border-emerald-500 focus:outline-none"
        />
      ) : (
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full rounded-xl border border-border/80 bg-background px-3 py-2 text-xs text-foreground focus:border-emerald-500 focus:outline-none"
        />
      )}
    </div>
  );
}

export default function AdminFacultyPortalPage() {
  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);
  const [form, setForm] = React.useState(DEFAULT_FACULTY_PORTAL_CMS);
  const [banner, setBanner] = React.useState({ type: "", text: "" });

  const showBanner = (type, text) => {
    setBanner({ type, text });
    setTimeout(() => setBanner({ type: "", text: "" }), 4000);
  };

  React.useEffect(() => {
    let active = true;
    async function loadCms() {
      try {
        const res = await fetch(`${API_BASE_URL}/admin/faculty-portal/cms`, {
          cache: "no-store",
          headers: getAuthHeaders(),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.message || "Failed to load CMS.");
        if (active) {
          setForm(mergeWithDefaults(json.data || {}));
        }
      } catch (err) {
        if (active) showBanner("error", err.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadCms();
    return () => {
      active = false;
    };
  }, []);

  const updateTop = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const updateNested = (section, key, value) => {
    setForm((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [key]: value,
      },
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`${API_BASE_URL}/admin/faculty-portal/cms`, {
        method: "PUT",
        headers: getAuthHeaders(),
        body: JSON.stringify({ data: form }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || "Save failed.");
      setForm(mergeWithDefaults(json.data || form));
      showBanner("success", "Faculty Portal CMS saved.");
    } catch (err) {
      showBanner("error", err.message || "Failed to save CMS.");
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefaults = () => {
    setForm(DEFAULT_FACULTY_PORTAL_CMS);
    showBanner("success", "Defaults loaded. Click Save to apply.");
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-border/80 bg-card/90 p-6 shadow-xs sm:flex-row sm:items-center">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight text-foreground">
            <Settings2 className="h-5 w-5 text-emerald-500" />
            <span>Faculty Portal CMS</span>
          </h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Customize headings, KPI labels, tabs, and button text synced with{" "}
            <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11px]">
              PageContent(&quot;faculty-portal&quot;)
            </code>
            .
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleResetDefaults}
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
            <Link href="/faculty" target="_blank">
              <span>Preview Faculty Portal</span>
              <ExternalLink className="ml-1.5 h-3.5 w-3.5" />
            </Link>
          </Button>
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

      {loading ? (
        <div className="flex items-center justify-center gap-2 py-20 text-xs text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin text-emerald-500" />
          <span>Loading Faculty Portal CMS...</span>
        </div>
      ) : (
        <form onSubmit={handleSave} className="space-y-6">
          {/* 1. Header & Branding */}
          <div className="space-y-4 rounded-3xl border border-border/80 bg-card/90 p-6 shadow-xs">
            <h2 className="text-sm font-extrabold text-foreground">
              Header & Identity Labels
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Field
                label="Portal Title Prefix"
                value={form.portalTitlePrefix}
                onChange={(v) => updateTop("portalTitlePrefix", v)}
              />
              <Field
                label="Department Prefix"
                value={form.departmentPrefix}
                onChange={(v) => updateTop("departmentPrefix", v)}
              />
              <Field
                label="Staff ID Label"
                value={form.staffIdLabel}
                onChange={(v) => updateTop("staffIdLabel", v)}
              />
              <Field
                label="Logout Button Label"
                value={form.logoutLabel}
                onChange={(v) => updateTop("logoutLabel", v)}
              />
            </div>
            <Field
              label="Header Subtitle"
              multiline
              value={form.headerSubtitle}
              onChange={(v) => updateTop("headerSubtitle", v)}
            />
          </div>

          {/* 2. KPI Cards & Navigation Tabs */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="space-y-4 rounded-3xl border border-border/80 bg-card/90 p-6 shadow-xs">
              <h2 className="text-sm font-extrabold text-foreground">
                KPI Card Labels
              </h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field
                  label="Students KPI"
                  value={form.kpiLabels.students}
                  onChange={(v) => updateNested("kpiLabels", "students", v)}
                />
                <Field
                  label="Assignments KPI"
                  value={form.kpiLabels.assignments}
                  onChange={(v) => updateNested("kpiLabels", "assignments", v)}
                />
                <Field
                  label="Pending Grading KPI"
                  value={form.kpiLabels.pendingGrading}
                  onChange={(v) =>
                    updateNested("kpiLabels", "pendingGrading", v)
                  }
                />
                <Field
                  label="Announcements KPI"
                  value={form.kpiLabels.announcements}
                  onChange={(v) =>
                    updateNested("kpiLabels", "announcements", v)
                  }
                />
              </div>
            </div>

            <div className="space-y-4 rounded-3xl border border-border/80 bg-card/90 p-6 shadow-xs">
              <h2 className="text-sm font-extrabold text-foreground">
                Tab Labels
              </h2>
              <div className="space-y-4">
                <Field
                  label="Assignments Tab"
                  value={form.tabs.assignments}
                  onChange={(v) => updateNested("tabs", "assignments", v)}
                />
                <Field
                  label="Academics Tab"
                  value={form.tabs.academics}
                  onChange={(v) => updateNested("tabs", "academics", v)}
                />
                <Field
                  label="Announcements Tab"
                  value={form.tabs.announcements}
                  onChange={(v) => updateNested("tabs", "announcements", v)}
                />
              </div>
            </div>
          </div>

          {/* 3. Assignments Section */}
          <div className="space-y-4 rounded-3xl border border-border/80 bg-card/90 p-6 shadow-xs">
            <h2 className="text-sm font-extrabold text-foreground">
              Assignments & Grading Section
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Field
                label="Create Heading"
                value={form.assignmentsSection.createHeading}
                onChange={(v) =>
                  updateNested("assignmentsSection", "createHeading", v)
                }
              />
              <Field
                label="Edit Heading"
                value={form.assignmentsSection.editHeading}
                onChange={(v) =>
                  updateNested("assignmentsSection", "editHeading", v)
                }
              />
              <Field
                label="Publish Button"
                value={form.assignmentsSection.publishButton}
                onChange={(v) =>
                  updateNested("assignmentsSection", "publishButton", v)
                }
              />
              <Field
                label="Update Button"
                value={form.assignmentsSection.updateButton}
                onChange={(v) =>
                  updateNested("assignmentsSection", "updateButton", v)
                }
              />
              <Field
                label="Grade Button"
                value={form.assignmentsSection.gradeButton}
                onChange={(v) =>
                  updateNested("assignmentsSection", "gradeButton", v)
                }
              />
              <Field
                label="Update Grade Button"
                value={form.assignmentsSection.updateGradeButton}
                onChange={(v) =>
                  updateNested("assignmentsSection", "updateGradeButton", v)
                }
              />
            </div>
            <Field
              label="Empty Submissions Text"
              value={form.assignmentsSection.emptySubmissionsText}
              onChange={(v) =>
                updateNested("assignmentsSection", "emptySubmissionsText", v)
              }
            />
          </div>

          {/* 4. Academics Section */}
          <div className="space-y-4 rounded-3xl border border-border/80 bg-card/90 p-6 shadow-xs">
            <h2 className="text-sm font-extrabold text-foreground">
              Attendance & Marks Section
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field
                label="Create Heading"
                value={form.academicsSection.createHeading}
                onChange={(v) =>
                  updateNested("academicsSection", "createHeading", v)
                }
              />
              <Field
                label="Edit Heading"
                value={form.academicsSection.editHeading}
                onChange={(v) =>
                  updateNested("academicsSection", "editHeading", v)
                }
              />
              <Field
                label="Course Dropdown Label"
                value={form.academicsSection.courseLabel}
                onChange={(v) =>
                  updateNested("academicsSection", "courseLabel", v)
                }
              />
              <Field
                label="Course Placeholder"
                value={form.academicsSection.coursePlaceholder}
                onChange={(v) =>
                  updateNested("academicsSection", "coursePlaceholder", v)
                }
              />
              <Field
                label="Section Dropdown Label"
                value={form.academicsSection.sectionLabel}
                onChange={(v) =>
                  updateNested("academicsSection", "sectionLabel", v)
                }
              />
              <Field
                label="Section Placeholder"
                value={form.academicsSection.sectionPlaceholder}
                onChange={(v) =>
                  updateNested("academicsSection", "sectionPlaceholder", v)
                }
              />
              <Field
                label="Save Button"
                value={form.academicsSection.saveButton}
                onChange={(v) =>
                  updateNested("academicsSection", "saveButton", v)
                }
              />
              <Field
                label="Update Button"
                value={form.academicsSection.updateButton}
                onChange={(v) =>
                  updateNested("academicsSection", "updateButton", v)
                }
              />
            </div>
            <Field
              label="Internal Split Hint Text"
              multiline
              value={form.academicsSection.internalHint}
              onChange={(v) =>
                updateNested("academicsSection", "internalHint", v)
              }
            />
          </div>

          {/* 5. Announcements Section */}
          <div className="space-y-4 rounded-3xl border border-border/80 bg-card/90 p-6 shadow-xs">
            <h2 className="text-sm font-extrabold text-foreground">
              Announcements Section
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Field
                label="Create Heading"
                value={form.announcementsSection.createHeading}
                onChange={(v) =>
                  updateNested("announcementsSection", "createHeading", v)
                }
              />
              <Field
                label="Edit Heading"
                value={form.announcementsSection.editHeading}
                onChange={(v) =>
                  updateNested("announcementsSection", "editHeading", v)
                }
              />
              <Field
                label="Publish Button"
                value={form.announcementsSection.publishButton}
                onChange={(v) =>
                  updateNested("announcementsSection", "publishButton", v)
                }
              />
              <Field
                label="Update Button"
                value={form.announcementsSection.updateButton}
                onChange={(v) =>
                  updateNested("announcementsSection", "updateButton", v)
                }
              />
              <Field
                label="Pinned Badge Label"
                value={form.announcementsSection.pinnedLabel}
                onChange={(v) =>
                  updateNested("announcementsSection", "pinnedLabel", v)
                }
              />
            </div>
          </div>

          {/* Save Bar */}
          <div className="flex justify-end">
            <Button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-emerald-500 px-6 text-xs font-bold text-slate-950 hover:bg-emerald-400"
            >
              <Save className="mr-1.5 h-3.5 w-3.5" />
              <span>{saving ? "Saving..." : "Save Faculty Portal CMS"}</span>
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
