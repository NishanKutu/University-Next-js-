"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  BookOpen,
  Clock,
  GraduationCap,
  Award,
  Sparkles,
  CheckCircle2,
  ArrowUpRight,
  Search,
  Star,
  Orbit,
  X,
  Layers,
  Briefcase,
  CalendarDays,
} from "lucide-react";
import { defaultCoursesPageData } from "@/lib/coursesFallbackData";

export default function CourseCatalogSection({
  sectionHeader = defaultCoursesPageData.catalogSection,
  courses = defaultCoursesPageData.courses,
}) {
  const [selectedSchool, setSelectedSchool] = React.useState("All");
  const [selectedLevel, setSelectedLevel] = React.useState("All");
  const [searchQuery, setSearchQuery] = React.useState("");
  const [activeCourse, setActiveCourse] = React.useState(null);

  const activeCourses = React.useMemo(() => {
    const list =
      Array.isArray(courses) && courses.length > 0
        ? courses
        : defaultCoursesPageData.courses;
    return list.filter((item) => item.enabled !== false);
  }, [courses]);

  // Dynamic Academic Schools from CMS items
  const schools = React.useMemo(() => {
    const unique = Array.from(
      new Set(activeCourses.map((c) => c.school).filter(Boolean)),
    );
    return ["All", ...unique];
  }, [activeCourses]);

  const levels = ["All", "Undergraduate", "Postgraduate"];

  const filteredCourses = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return activeCourses.filter((course) => {
      if (selectedSchool !== "All" && course.school !== selectedSchool) {
        return false;
      }
      if (
        selectedLevel !== "All" &&
        !(course.level || "")
          .toLowerCase()
          .includes(selectedLevel.toLowerCase())
      ) {
        return false;
      }
      if (q) {
        const haystack = `${course.title || ""} ${course.code || ""} ${
          course.summary || ""
        } ${course.school || ""} ${(course.careers || []).join(" ")}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [activeCourses, selectedSchool, selectedLevel, searchQuery]);

  // Close drawer on Escape & lock background scroll
  React.useEffect(() => {
    if (!activeCourse) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") setActiveCourse(null);
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeCourse]);

  return (
    <section
      id="courses-catalog"
      className="relative z-20 scroll-mt-16 border-t border-border/60 bg-background py-16 md:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mx-auto max-w-3xl text-center">
          {sectionHeader?.eyebrow && (
            <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3.5 py-1 text-xs font-semibold tracking-widest text-amber-600 uppercase dark:text-amber-400">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{sectionHeader.eyebrow}</span>
            </div>
          )}

          <h2 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            {sectionHeader?.title}
          </h2>

          {sectionHeader?.subtitle && (
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
              {sectionHeader.subtitle}
            </p>
          )}
        </div>

        {/* Filter & Search Dock */}
        <div className="mt-10 rounded-3xl border border-border/80 bg-card/85 p-4 shadow-sm sm:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            {/* Academic School Tabs */}
            <div className="flex flex-wrap items-center gap-2">
              {schools.map((school) => {
                const isActive = selectedSchool === school;
                return (
                  <button
                    key={school}
                    type="button"
                    onClick={() => setSelectedSchool(school)}
                    className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all ${
                      isActive
                        ? "border-amber-500 bg-amber-500 text-slate-950 shadow-xs"
                        : "border-border/70 bg-background/80 text-muted-foreground hover:border-amber-500/40 hover:text-foreground"
                    }`}
                  >
                    {school}
                  </button>
                );
              })}
            </div>

            {/* Study Level Tabs + Search */}
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="inline-flex rounded-full border border-border/80 bg-background/80 p-1">
                {levels.map((lvl) => {
                  const isActive = selectedLevel === lvl;
                  return (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setSelectedLevel(lvl)}
                      className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition-all ${
                        isActive
                          ? "bg-foreground text-background"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {lvl}
                    </button>
                  );
                })}
              </div>

              <div className="relative min-w-[200px] flex-1 sm:w-60 sm:flex-initial">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search degree or career..."
                  aria-label="Search degree programmes"
                  className="h-9 w-full rounded-full border border-border/80 bg-background/80 pr-4 pl-9 text-xs text-foreground placeholder:text-muted-foreground focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Programmes Grid */}
        {filteredCourses.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-border/80 bg-card/80 p-12 text-center">
            <Orbit className="mx-auto mb-3 h-8 w-8 text-amber-500" />
            <p className="text-sm font-medium text-muted-foreground">
              No academic programmes match your current filters.
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setSelectedSchool("All");
                setSelectedLevel("All");
                setSearchQuery("");
              }}
              className="mt-4 rounded-full"
            >
              Reset Filters
            </Button>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
            {filteredCourses.map((course, idx) => {
              const cardKey = course.id || course.slug || idx;
              const highlights = Array.isArray(course.highlights)
                ? course.highlights
                : [];

              return (
                <article
                  key={cardKey}
                  className={`flex flex-col justify-between rounded-3xl border bg-card/90 p-6 shadow-sm transition-all duration-300 sm:p-7 ${
                    course.featured
                      ? "border-amber-500/45 shadow-[0_16px_45px_-15px_rgba(245,158,11,0.18)]"
                      : "border-border/80 hover:border-amber-500/40 hover:shadow-lg"
                  }`}
                >
                  <div>
                    {/* Top Metadata Badges */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        {course.school && (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-[11px] font-semibold tracking-wider text-amber-600 uppercase dark:text-amber-400">
                            <Orbit className="h-3 w-3" />
                            <span>{course.school}</span>
                          </span>
                        )}

                        {course.level && (
                          <span className="rounded-full border border-border/80 bg-background/80 px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
                            {course.level}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        {course.code && (
                          <span className="font-mono text-[11px] font-semibold text-muted-foreground">
                            {course.code}
                          </span>
                        )}
                        {course.featured && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-500 px-2.5 py-0.5 text-[10px] font-extrabold tracking-wider text-slate-950 uppercase">
                            <Star className="h-2.5 w-2.5 fill-slate-950" />
                            <span>Popular</span>
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Title & Awarding Body */}
                    <h3 className="mt-4 text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                      {course.title}
                    </h3>

                    {course.awardingBody && (
                      <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-amber-600 dark:text-amber-400">
                        <Award className="h-3.5 w-3.5" />
                        <span>{course.awardingBody}</span>
                      </p>
                    )}

                    {/* Summary */}
                    {course.summary && (
                      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                        {course.summary}
                      </p>
                    )}

                    {/* Telemetry Strip: Duration + Credits + Mode */}
                    <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
                      {course.duration && (
                        <span className="inline-flex items-center gap-1.5 rounded-xl border border-border/70 bg-background/75 px-3 py-1.5 font-medium text-foreground">
                          <Clock className="h-3.5 w-3.5 text-amber-500" />
                          <span>{course.duration}</span>
                        </span>
                      )}
                      {course.credits && (
                        <span className="inline-flex items-center gap-1.5 rounded-xl border border-border/70 bg-background/75 px-3 py-1.5 font-medium text-foreground">
                          <GraduationCap className="h-3.5 w-3.5 text-sky-500" />
                          <span>{course.credits}</span>
                        </span>
                      )}
                    </div>

                    {/* Key Highlights List */}
                    {highlights.length > 0 && (
                      <ul className="mt-5 space-y-2">
                        {highlights.slice(0, 3).map((item, hIdx) => (
                          <li
                            key={hIdx}
                            className="flex items-start gap-2 text-xs text-muted-foreground"
                          >
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {/* Card Footer */}
                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-4">
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <CalendarDays className="h-3.5 w-3.5 text-amber-500" />
                      <span>Intake: {course.intake || "September"}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setActiveCourse(course)}
                        className="cursor-pointer rounded-full text-xs hover:border-amber-500/50"
                      >
                        <Layers className="mr-1.5 h-3.5 w-3.5 text-amber-500" />
                        <span>Curriculum</span>
                      </Button>

                      <Button
                        asChild
                        size="sm"
                        className="rounded-full bg-amber-500 px-4 text-xs font-semibold text-slate-950 hover:bg-amber-400"
                      >
                        <Link
                          href={course.applyLink || "/contact"}
                          className="inline-flex items-center gap-1"
                        >
                          <span>Apply Now</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                      </Button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* ---------------- PORTALED CURRICULUM & MODULES SLIDE-OVER (z-[100]) ---------------- */}
      {activeCourse &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="course-drawer-title"
            className="fixed inset-0 z-[100] flex justify-end"
          >
            {/* Dimmed Backdrop */}
            <div
              onClick={() => setActiveCourse(null)}
              className="fixed inset-0 bg-slate-950/65 backdrop-blur-xs transition-opacity"
            />

            {/* Slide-Over Panel */}
            <div className="relative z-10 flex h-full w-full max-w-xl flex-col justify-between overflow-y-auto border-l border-border/80 bg-card p-6 shadow-2xl sm:p-8">
              <div>
                {/* Header */}
                <div className="flex items-start justify-between gap-4 border-b border-border/60 pb-5">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      {activeCourse.code && (
                        <span className="rounded-full bg-amber-500 px-2.5 py-0.5 font-mono text-[10px] font-extrabold text-slate-950">
                          {activeCourse.code}
                        </span>
                      )}
                      {activeCourse.school && (
                        <span className="inline-flex items-center rounded-full border border-amber-500/35 bg-amber-500/10 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-amber-600 uppercase dark:text-amber-400">
                          {activeCourse.school}
                        </span>
                      )}
                    </div>

                    <h3
                      id="course-drawer-title"
                      className="mt-2.5 text-xl font-extrabold tracking-tight text-foreground sm:text-2xl"
                    >
                      {activeCourse.title}
                    </h3>

                    {activeCourse.awardingBody && (
                      <p className="mt-1 text-xs font-medium text-amber-600 dark:text-amber-400">
                        {activeCourse.awardingBody}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveCourse(null)}
                    aria-label="Close curriculum drawer"
                    className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-border/80 bg-background/80 text-muted-foreground transition-colors hover:border-amber-500/50 hover:text-foreground"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* Body */}
                <div className="mt-6 space-y-6">
                  {activeCourse.summary && (
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {activeCourse.summary}
                    </p>
                  )}

                  {/* Quick Telemetry Grid */}
                  <div className="grid grid-cols-2 gap-3 rounded-2xl border border-border/70 bg-background/70 p-4 text-xs sm:grid-cols-3">
                    <div>
                      <p className="text-muted-foreground">Duration</p>
                      <p className="mt-0.5 font-bold text-foreground">
                        {activeCourse.duration}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Credit Load</p>
                      <p className="mt-0.5 font-bold text-foreground">
                        {activeCourse.credits}
                      </p>
                    </div>
                    <div className="col-span-2 sm:col-span-1">
                      <p className="text-muted-foreground">Delivery Mode</p>
                      <p className="mt-0.5 font-bold text-foreground">
                        {activeCourse.mode || "On-Campus"}
                      </p>
                    </div>
                  </div>

                  {/* Year-by-Year Curriculum Modules */}
                  {Array.isArray(activeCourse.semesters) &&
                    activeCourse.semesters.length > 0 && (
                      <div>
                        <h4 className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-foreground uppercase">
                          <BookOpen className="h-3.5 w-3.5 text-amber-500" />
                          <span>Curriculum & Core Modules</span>
                        </h4>

                        <div className="mt-3 space-y-3">
                          {activeCourse.semesters.map((sem, sIdx) => (
                            <div
                              key={sIdx}
                              className="rounded-2xl border border-border/70 bg-background/60 p-4"
                            >
                              <p className="text-xs font-bold text-amber-600 dark:text-amber-400">
                                {sem.year}
                              </p>
                              <ul className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                                {(sem.modules || []).map((mod, mIdx) => (
                                  <li
                                    key={mIdx}
                                    className="flex items-start gap-2 text-xs text-foreground"
                                  >
                                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                                    <span>{mod}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                  {/* Entry Requirements */}
                  {Array.isArray(activeCourse.entryRequirements) &&
                    activeCourse.entryRequirements.length > 0 && (
                      <div>
                        <h4 className="text-xs font-bold tracking-wider text-foreground uppercase">
                          Entry Requirements
                        </h4>
                        <ul className="mt-2.5 space-y-2">
                          {activeCourse.entryRequirements.map((req, rIdx) => (
                            <li
                              key={rIdx}
                              className="flex items-start gap-2.5 rounded-xl border border-border/60 bg-background/60 p-3 text-xs text-foreground"
                            >
                              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                              <span>{req}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                  {/* Career Outcomes */}
                  {Array.isArray(activeCourse.careers) &&
                    activeCourse.careers.length > 0 && (
                      <div>
                        <h4 className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-foreground uppercase">
                          <Briefcase className="h-3.5 w-3.5 text-sky-500" />
                          <span>Graduate Career Pathways</span>
                        </h4>
                        <div className="mt-2.5 flex flex-wrap gap-2">
                          {activeCourse.careers.map((role, cIdx) => (
                            <span
                              key={cIdx}
                              className="rounded-full border border-border/80 bg-background/80 px-3 py-1 text-xs font-medium text-foreground"
                            >
                              {role}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                </div>
              </div>

              {/* Sticky Footer */}
              <div className="mt-8 flex items-center gap-3 border-t border-border/60 pt-5">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setActiveCourse(null)}
                  className="flex-1 rounded-full"
                >
                  Close
                </Button>
                <Button
                  asChild
                  className="flex-1 rounded-full bg-amber-500 font-semibold text-slate-950 hover:bg-amber-400"
                >
                  <Link
                    href={activeCourse.applyLink || "/contact"}
                    onClick={() => setActiveCourse(null)}
                    className="inline-flex items-center justify-center gap-1.5"
                  >
                    <span>Apply for Programme</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </section>
  );
}
