"use client";

import * as React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { GitCompareArrows, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { defaultCoursesPageData } from "@/lib/coursesFallbackData";

export default function CourseCompareSection({
  comparatorConfig = defaultCoursesPageData.comparator,
  courses = defaultCoursesPageData.courses,
}) {
  const activeCourses = React.useMemo(() => {
    const list =
      Array.isArray(courses) && courses.length > 0
        ? courses
        : defaultCoursesPageData.courses;
    return list.filter((c) => c.enabled !== false);
  }, [courses]);

  const [leftId, setLeftId] = React.useState(activeCourses[0]?.id || "");
  const [rightId, setRightId] = React.useState(
    activeCourses[1]?.id || activeCourses[0]?.id || "",
  );

  const leftCourse =
    activeCourses.find((c) => c.id === leftId) || activeCourses[0];
  const rightCourse =
    activeCourses.find((c) => c.id === rightId) ||
    activeCourses[1] ||
    activeCourses[0];

  if (!leftCourse || !rightCourse) return null;

  const comparisonRows = [
    {
      label: "Academic School",
      left: leftCourse.school,
      right: rightCourse.school,
    },
    {
      label: "Degree Level",
      left: leftCourse.level,
      right: rightCourse.level,
    },
    {
      label: "Duration",
      left: leftCourse.duration,
      right: rightCourse.duration,
    },
    {
      label: "Credit Framework",
      left: leftCourse.credits,
      right: rightCourse.credits,
    },
    {
      label: "Awarding Body",
      left: leftCourse.awardingBody,
      right: rightCourse.awardingBody,
    },
    {
      label: "Intake Windows",
      left: leftCourse.intake,
      right: rightCourse.intake,
    },
    {
      label: "Delivery Mode",
      left: leftCourse.mode,
      right: rightCourse.mode,
    },
  ];

  return (
    <section
      id="courses-comparator"
      className="relative z-20 scroll-mt-16 border-t border-border/60 bg-background py-16 md:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3.5 py-1 text-xs font-semibold tracking-widest text-amber-600 uppercase dark:text-amber-400">
            <GitCompareArrows className="h-3.5 w-3.5" />
            <span>{comparatorConfig?.eyebrow}</span>
          </div>
          <h2 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            {comparatorConfig?.title}
          </h2>
          {comparatorConfig?.subtitle && (
            <p className="mt-2.5 text-sm text-muted-foreground">
              {comparatorConfig.subtitle}
            </p>
          )}
        </div>

        {/* Selector Row */}
        <div className="mt-10 rounded-3xl border border-border/85 bg-card/90 p-5 shadow-lg sm:p-8">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="compare-course-left"
                className="mb-1.5 block text-[11px] font-bold tracking-wider text-amber-600 uppercase dark:text-amber-400"
              >
                Programme A
              </label>
              <select
                id="compare-course-left"
                value={leftCourse.id}
                onChange={(e) => setLeftId(e.target.value)}
                className="w-full rounded-xl border border-border/80 bg-background/85 px-4 py-2.5 text-sm font-semibold text-foreground focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 focus:outline-none"
              >
                {activeCourses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="compare-course-right"
                className="mb-1.5 block text-[11px] font-bold tracking-wider text-sky-600 uppercase dark:text-sky-400"
              >
                Programme B
              </label>
              <select
                id="compare-course-right"
                value={rightCourse.id}
                onChange={(e) => setRightId(e.target.value)}
                className="w-full rounded-xl border border-border/80 bg-background/85 px-4 py-2.5 text-sm font-semibold text-foreground focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 focus:outline-none"
              >
                {activeCourses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Matrix Rows */}
          <div className="mt-6 divide-y divide-border/60 border-t border-border/60">
            {comparisonRows.map((row) => (
              <div
                key={row.label}
                className="grid grid-cols-1 gap-2 py-3.5 text-xs sm:grid-cols-12 sm:items-center sm:gap-4 sm:text-sm"
              >
                <div className="font-bold text-muted-foreground sm:col-span-3">
                  {row.label}
                </div>
                <div className="font-medium text-foreground sm:col-span-4">
                  {row.left || "—"}
                </div>
                <div className="hidden text-center text-muted-foreground/40 sm:col-span-1 sm:block">
                  vs
                </div>
                <div className="font-medium text-foreground sm:col-span-4">
                  {row.right || "—"}
                </div>
              </div>
            ))}

            {/* Top Career Outcomes Comparison */}
            <div className="grid grid-cols-1 gap-3 py-4 text-xs sm:grid-cols-12 sm:gap-4">
              <div className="font-bold text-muted-foreground sm:col-span-3">
                Key Career Tracks
              </div>
              <div className="space-y-1.5 sm:col-span-4">
                {(leftCourse.careers || []).slice(0, 3).map((c, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-1.5 text-foreground"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-amber-500" />
                    <span>{c}</span>
                  </div>
                ))}
              </div>
              <div className="hidden sm:col-span-1 sm:block" />
              <div className="space-y-1.5 sm:col-span-4">
                {(rightCourse.careers || []).slice(0, 3).map((c, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-1.5 text-foreground"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-sky-500" />
                    <span>{c}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Dual Apply Footer */}
          <div className="mt-6 grid grid-cols-1 gap-3 border-t border-border/60 pt-5 sm:grid-cols-2">
            <Button
              asChild
              className="rounded-full bg-amber-500 font-semibold text-slate-950 hover:bg-amber-400"
            >
              <Link
                href={leftCourse.applyLink || "/contact"}
                className="inline-flex items-center justify-center gap-1.5"
              >
                <span>Apply: {leftCourse.code || "Programme A"}</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Button>

            <Button
              asChild
              variant="outline"
              className="rounded-full border-border/80 font-semibold hover:border-amber-500/50"
            >
              <Link
                href={rightCourse.applyLink || "/contact"}
                className="inline-flex items-center justify-center gap-1.5"
              >
                <span>Apply: {rightCourse.code || "Programme B"}</span>
                <ArrowUpRight className="h-4 w-4 text-amber-500" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
