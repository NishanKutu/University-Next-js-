"use client";

import * as React from "react";
import Link from "next/link";
import { useStudentPortal } from "@/lib/useStudentPortal";
import {
  Bell,
  CalendarDays,
  Pin,
  ArrowUpRight,
  Loader2,
  FileCheck2,
  Sparkles,
  Megaphone,
  ExternalLink,
} from "lucide-react";

const CATEGORY_STYLES = {
  "Exam Form": {
    badge: "border-rose-500/40 bg-rose-500/15 text-rose-700 dark:text-rose-300",
    icon: FileCheck2,
  },
  "Event Registration": {
    badge:
      "border-amber-500/40 bg-amber-500/15 text-amber-700 dark:text-amber-300",
    icon: Sparkles,
  },
  "Academic Notice": {
    badge: "border-sky-500/40 bg-sky-500/15 text-sky-700 dark:text-sky-300",
    icon: Megaphone,
  },
  Scholarship: {
    badge:
      "border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
    icon: Sparkles,
  },
};

export default function StudentAnnouncementsPage() {
  const { data, loading, error } = useStudentPortal();
  const [selectedCategory, setSelectedCategory] = React.useState("All");

  const profile = data?.profile || {};
  const cms = data?.portalCms?.announcements || {};
  const deptLabel = profile.department || profile.faculty || "your department";
  const announcements = React.useMemo(
    () => data?.announcements || [],
    [data?.announcements],
  );

  const categories = React.useMemo(() => {
    const set = new Set(["All"]);
    announcements.forEach((a) => {
      if (a.category) set.add(a.category);
    });
    return Array.from(set);
  }, [announcements]);

  const filtered = React.useMemo(() => {
    if (selectedCategory === "All") return announcements;
    return announcements.filter((a) => a.category === selectedCategory);
  }, [announcements, selectedCategory]);

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 py-20 text-xs text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin text-emerald-500" />
        <span>Loading institutional & department announcements...</span>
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
        <div className="mb-1.5 inline-flex items-center gap-1.5 rounded-full border border-sky-500/35 bg-sky-500/10 px-3 py-0.5 text-[11px] font-bold tracking-wider text-sky-600 uppercase dark:text-sky-400">
          <Bell className="h-3 w-3" />
          <span>{cms.badge || "Notice Board & Deadlines"}</span>
        </div>
        <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
          {cms.title || "Announcements, Exam Forms & Event Registrations"}
        </h1>
        <p className="mt-1 text-xs text-muted-foreground">
          {cms.subtitlePrefix ||
            "Stay updated on examination form submission windows, campus event registrations, and notices for"}{" "}
          <strong className="text-foreground">{deptLabel}</strong>.
        </p>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
              selectedCategory === cat
                ? "bg-emerald-500 text-slate-950"
                : "border border-border/80 bg-card/80 text-muted-foreground hover:text-foreground"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Announcements List */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-border/80 bg-card/90 p-12 text-center text-xs text-muted-foreground">
          {cms.emptyMessage || "No announcements found in this category."}
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => {
            const style =
              CATEGORY_STYLES[item.category] ||
              CATEGORY_STYLES["Academic Notice"];
            const CatIcon = style.icon;

            return (
              <div
                key={item._id}
                className="rounded-3xl border border-border/80 bg-card/90 p-6 shadow-xs"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      {item.pinned && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-500 px-2.5 py-0.5 text-[10px] font-extrabold text-slate-950">
                          <Pin className="h-3 w-3" />
                          <span>{cms.pinnedLabel || "PINNED"}</span>
                        </span>
                      )}

                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${style.badge}`}
                      >
                        <CatIcon className="h-3 w-3" />
                        <span>{item.category}</span>
                      </span>

                      <span className="text-[11px] text-muted-foreground">
                        Audience: {item.targetFaculty}
                        {item.targetProgramme && item.targetProgramme !== "All"
                          ? ` • ${item.targetProgramme}`
                          : ""}
                        {item.targetSection && item.targetSection !== "All"
                          ? ` • ${item.targetSection}`
                          : ""}{" "}
                        ({item.targetSemester})
                      </span>
                    </div>

                    <h2 className="text-lg font-extrabold text-foreground">
                      {item.title}
                    </h2>
                    <p className="max-w-3xl text-xs leading-relaxed text-muted-foreground">
                      {item.summary}
                    </p>

                    {item.attachmentUrl &&
                      (item.attachmentType === "image" ? (
                        <a
                          href={item.attachmentUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-2 block w-fit"
                        >
                          <img
                            src={item.attachmentUrl}
                            alt={item.attachmentName || "Notice attachment"}
                            className="max-h-72 max-w-full rounded-xl border border-border/80 object-contain"
                          />
                        </a>
                      ) : (
                        <a
                          href={item.attachmentUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-2 inline-flex w-fit items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-1.5 text-[11px] font-bold text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-300"
                        >
                          <span>
                            {item.attachmentName || "View attachment"}
                          </span>
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      ))}

                    <div className="flex flex-wrap items-center gap-4 pt-1 text-[11px] text-muted-foreground">
                      <span>Posted by {item.postedBy}</span>
                      {item.deadlineDate && (
                        <span className="inline-flex items-center gap-1 font-bold text-amber-600 dark:text-amber-400">
                          <CalendarDays className="h-3.5 w-3.5" />
                          <span>
                            Deadline:{" "}
                            {new Date(item.deadlineDate).toLocaleDateString(
                              "en-US",
                              {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              },
                            )}
                          </span>
                        </span>
                      )}
                    </div>
                  </div>

                  {item.ctaLink && (
                    <Link
                      href={item.ctaLink}
                      className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 shadow-xs hover:bg-emerald-400"
                    >
                      <span>
                        {item.ctaLabel || cms.defaultCtaLabel || "Open Details"}
                      </span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
