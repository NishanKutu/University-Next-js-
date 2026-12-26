"use client";

import * as React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowUpRight, GraduationCap } from "lucide-react";

export const defaultCourseData = {
  eyebrow: "Academic Pathways",
  title: "Our Courses",
  subtitle:
    "Our institution provides comprehensive undergraduate & postgraduate programmes designed to build industry-ready graduates with strong academic foundations and hands-on skills.",
  viewAllLabel: "View All Programmes",
  viewAllLink: "/courses",
  levels: [
    {
      id: "high-school",
      label: "A-Level / +2",
      streams: [
        {
          id: "all-streams",
          label: "All Streams",
          courses: [
            {
              id: "hs-1",
              prefix: "Cambridge",
              title: "Science Stream",
              subtitle: "Physics, Chemistry, Mathematics & Computer Science",
              accentColor: "rose",
              slug: "/contact",
            },
            {
              id: "hs-2",
              prefix: "Cambridge",
              title: "Non-Science & Management",
              subtitle: "Economics, Accounting, Business & Mathematics",
              accentColor: "amber",
              slug: "/contact",
            },
          ],
        },
      ],
    },
    {
      id: "bachelors",
      label: "Bachelors",
      streams: [
        {
          id: "it-degree",
          label: "IT Degree",
          courses: [
            {
              id: "bsc-1",
              prefix: "Bachelor in",
              title: "Computing",
              subtitle: "BSc (Hons) Computing",
              accentColor: "rose",
              slug: "/contact",
            },
            {
              id: "bsc-2",
              prefix: "Bachelor in",
              title: "Computer Networking and IT Security",
              subtitle: "BSc (Hons) Computer Networking and IT Security",
              accentColor: "amber",
              slug: "/contact",
            },
            {
              id: "bsc-3",
              prefix: "Bachelor in",
              title: "Multimedia Technologies",
              subtitle: "BSc (Hons) Multimedia Technologies",
              accentColor: "emerald",
              slug: "/contact",
            },
            {
              id: "bsc-4",
              prefix: "Bachelor in",
              title: "Artificial Intelligence",
              subtitle: "BSc (Hons) Computing with Artificial Intelligence",
              accentColor: "sky",
              slug: "/contact",
            },
          ],
        },
        {
          id: "business-degree",
          label: "Business Degree",
          courses: [
            {
              id: "bba-1",
              prefix: "Bachelor in",
              title: "International Business",
              subtitle: "BA (Hons) Business Administration",
              accentColor: "rose",
              slug: "/contact",
            },
            {
              id: "bba-2",
              prefix: "Bachelor in",
              title: "Digital Business Management",
              subtitle: "BA (Hons) Business Administration",
              accentColor: "sky",
              slug: "/contact",
            },
            {
              id: "bba-3",
              prefix: "Bachelor in",
              title: "Advertising and Marketing",
              subtitle: "BA (Hons) Business Administration",
              accentColor: "amber",
              slug: "/contact",
            },
            {
              id: "bba-4",
              prefix: "Bachelor in",
              title: "Events and Tourism Management",
              subtitle: "BA (Hons) Business Administration",
              accentColor: "emerald",
              slug: "/contact",
            },
            {
              id: "bba-5",
              prefix: "Bachelor in",
              title: "Accounting and Finance",
              subtitle: "BA (Hons) Business Administration",
              accentColor: "amber",
              slug: "/contact",
            },
          ],
        },
      ],
    },
    {
      id: "masters",
      label: "Masters",
      streams: [
        {
          id: "msc-it",
          label: "IT Degree",
          courses: [
            {
              id: "msc-1",
              prefix: "MSc IT with Specialisation in",
              title: "Cyber Threat Intelligence",
              subtitle: "Master of Science in Information Technology",
              accentColor: "amber",
              slug: "/contact",
            },
            {
              id: "msc-2",
              prefix: "MSc IT with Specialisation in",
              title: "Artificial Intelligence",
              subtitle: "Master of Science in Information Technology",
              accentColor: "sky",
              slug: "/contact",
            },
            {
              id: "msc-3",
              prefix: "MSc IT with Specialisation in",
              title: "Data Analytics",
              subtitle: "Master of Science in Information Technology",
              accentColor: "emerald",
              slug: "/contact",
            },
            {
              id: "msc-4",
              prefix: "MSc IT with Specialisation in",
              title: "Software Engineering",
              subtitle: "Master of Science in Information Technology",
              accentColor: "sky",
              slug: "/contact",
            },
            {
              id: "msc-5",
              prefix: "MSc IT with Specialisation in",
              title: "DevOps",
              subtitle: "Master of Science in Information Technology",
              accentColor: "rose",
              slug: "/contact",
            },
          ],
        },
      ],
    },
  ],
};

// Pastel card theme presets selectable from the Admin Dashboard
const cardThemeMap = {
  rose: {
    cardBg:
      "bg-gradient-to-br from-rose-50/90 via-rose-50/40 to-background border-rose-200/70 hover:border-rose-300 dark:from-rose-950/30 dark:via-card dark:to-card dark:border-rose-900/50",
    titleColor: "text-rose-600 dark:text-rose-400",
    glow: "bg-rose-400/15",
  },
  amber: {
    cardBg:
      "bg-gradient-to-br from-amber-50/90 via-amber-50/40 to-background border-amber-200/70 hover:border-amber-300 dark:from-amber-950/30 dark:via-card dark:to-card dark:border-amber-900/50",
    titleColor: "text-amber-600 dark:text-amber-400",
    glow: "bg-amber-400/15",
  },
  emerald: {
    cardBg:
      "bg-gradient-to-br from-emerald-50/90 via-emerald-50/40 to-background border-emerald-200/70 hover:border-emerald-300 dark:from-emerald-950/30 dark:via-card dark:to-card dark:border-emerald-900/50",
    titleColor: "text-emerald-600 dark:text-emerald-400",
    glow: "bg-emerald-400/15",
  },
  sky: {
    cardBg:
      "bg-gradient-to-br from-sky-50/90 via-sky-50/40 to-background border-sky-200/70 hover:border-sky-300 dark:from-sky-950/30 dark:via-card dark:to-card dark:border-sky-900/50",
    titleColor: "text-sky-600 dark:text-sky-400",
    glow: "bg-sky-400/15",
  },
};

function toCourseSlug(value = "") {
  return String(value)
    .toLowerCase()
    .trim()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// function getCourseHref(course) {
//   const raw = String(course?.slug || "").trim();
//   if (raw.startsWith("/courses?course=") || raw.startsWith("/courses/")) {
//     return raw;
//   }
//   if (!raw || raw === "/contact" || raw === "/courses") {
//     const key = toCourseSlug(course?.subtitle || course?.title || course?.id);
//     return key ? `/courses?course=${encodeURIComponent(key)}` : "/courses";
//   }
//   return raw;
// }

function getCourseHref(course) {
  const raw = String(course?.slug || "").trim();
  if (raw.startsWith("/courses?course=") || raw.startsWith("/courses/")) {
    return raw;
  }
  if (!raw || raw === "/contact" || raw === "/courses") {
    const key = toCourseSlug(course?.title || course?.subtitle || course?.id);
    return key ? `/courses?course=${encodeURIComponent(key)}` : "/courses";
  }
  return raw;
}

export default function OurCourseSection({ courseData }) {
  const eyebrow = courseData?.eyebrow ?? defaultCourseData.eyebrow;
  const title = courseData?.title ?? defaultCourseData.title;
  const subtitle = courseData?.subtitle ?? defaultCourseData.subtitle;
  const viewAllLabel =
    courseData?.viewAllLabel ?? defaultCourseData.viewAllLabel;
  const viewAllLink = courseData?.viewAllLink ?? defaultCourseData.viewAllLink;
  const levels = Array.isArray(courseData?.levels)
    ? courseData.levels
    : defaultCourseData.levels;

  // Default to the Undergraduate/Bachelors level if present
  const defaultLevelIdx = (() => {
    const undergradIdx = levels.findIndex((lvl) =>
      /undergrad|bachelor/i.test(String(lvl?.label || "")),
    );
    if (undergradIdx !== -1) return undergradIdx;
    return levels.length > 1 ? 1 : 0;
  })();
  const [selectedLevelIdx, setSelectedLevelIdx] =
    React.useState(defaultLevelIdx);
  const [selectedStreamIdx, setSelectedStreamIdx] = React.useState(0);

  const safeLevelIdx = selectedLevelIdx >= levels.length ? 0 : selectedLevelIdx;
  const activeLevel = levels[safeLevelIdx] || levels[0];
  const streams = activeLevel?.streams || [];
  const safeStreamIdx =
    selectedStreamIdx >= streams.length ? 0 : selectedStreamIdx;
  const activeStream = streams[safeStreamIdx] || streams[0];
  const courses = activeStream?.courses || [];

  const handleLevelChange = (idx) => {
    setSelectedLevelIdx(idx);
    setSelectedStreamIdx(0);
  };

  return (
    <section className="relative z-20 -mt-[100vh] rounded-t-3xl border-t border-border bg-background pt-12 pb-16 shadow-[0_-22px_50px_-12px_rgba(0,0,0,0.12)] md:pt-16 md:pb-20 dark:shadow-[0_-22px_50px_-12px_rgba(0,0,0,0.55)]">
      {/* Subtle top curtain handle pill */}
      <div
        aria-hidden="true"
        className="mx-auto mb-8 h-1.5 w-14 rounded-full bg-border"
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* ---------------- CENTERED SECTION HEADER ---------------- */}
        <div className="mx-auto max-w-2xl text-center">
          <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3.5 py-1 text-xs font-semibold tracking-widest text-amber-600 uppercase dark:text-amber-400">
            <GraduationCap className="h-3.5 w-3.5" />
            <span>{eyebrow}</span>
          </div>

          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl md:text-5xl">
            {title}
          </h2>

          <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
            {subtitle}
          </p>

          <div className="mt-6">
            <Button
              asChild
              variant="outline"
              size="sm"
              className="rounded-full px-6"
            >
              <Link
                href={viewAllLink}
                className="inline-flex items-center gap-1.5"
              >
                <span>{viewAllLabel}</span>
                <ArrowUpRight className="h-4 w-4 text-amber-500" />
              </Link>
            </Button>
          </div>
        </div>

        {/* ---------------- TIER 1: ACADEMIC LEVEL SEGMENTED PILL ---------------- */}
        <div className="mt-10 flex flex-col items-center justify-center gap-4">
          <div
            role="tablist"
            aria-label="Academic levels"
            className="inline-flex flex-wrap items-center justify-center rounded-full border border-border bg-muted/60 p-1.5 shadow-inner"
          >
            {levels.map((level, idx) => {
              const isActive = idx === safeLevelIdx;
              return (
                <button
                  key={level.id || idx}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleLevelChange(idx)}
                  className={`cursor-pointer rounded-full px-6 py-2.5 text-xs font-medium transition-all duration-300 sm:text-sm ${
                    isActive
                      ? "bg-slate-900 text-white shadow-md dark:bg-primary dark:text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {level.label}
                </button>
              );
            })}
          </div>

          {/* ---------------- TIER 2: STREAM SUB-TABS (Shown when >1 stream exists) ---------------- */}
          {streams.length > 1 && (
            <div
              role="tablist"
              aria-label="Programme streams"
              className="inline-flex flex-wrap items-center justify-center rounded-full border border-border bg-muted/60 p-1.5 shadow-inner"
            >
              {streams.map((stream, idx) => {
                const isActive = idx === safeStreamIdx;
                return (
                  <button
                    key={stream.id || idx}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setSelectedStreamIdx(idx)}
                    className={`cursor-pointer rounded-full px-6 py-2 text-xs font-medium transition-all duration-300 sm:text-sm ${
                      isActive
                        ? "bg-slate-900 text-white shadow-md dark:bg-primary dark:text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {stream.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* ---------------- COURSE CARDS GRID ---------------- */}
        <div className="mt-10 grid min-h-[220px] grid-cols-1 content-start gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {courses.map((course, idx) => {
            const theme = cardThemeMap[course.accentColor] || cardThemeMap.sky;

            return (
              <Link
                key={course.id || idx}
                href={getCourseHref(course)}
                className={`group relative flex min-h-[210px] flex-col justify-between overflow-hidden rounded-2xl border p-6 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl ${theme.cardBg}`}
              >
                {/* Decorative soft corner orb */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute -top-8 -right-8 h-28 w-28 rounded-full blur-2xl transition-transform duration-500 group-hover:scale-125 ${theme.glow}`}
                />

                <div>
                  {course.prefix && (
                    <p className="text-xs font-medium text-muted-foreground">
                      {course.prefix}
                    </p>
                  )}

                  <h3
                    className={`mt-1 text-xl leading-snug font-bold tracking-tight ${theme.titleColor}`}
                  >
                    {course.title}
                  </h3>
                </div>

                <div className="mt-6 flex items-end justify-between gap-2">
                  {course.subtitle && (
                    <p className="text-xs text-muted-foreground/90">
                      {course.subtitle}
                    </p>
                  )}
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground opacity-0 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
