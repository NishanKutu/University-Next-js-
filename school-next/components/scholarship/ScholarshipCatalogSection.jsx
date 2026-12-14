"use client";

import * as React from "react";
import Link from "next/link";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/button";
import {
  Award,
  GraduationCap,
  FlaskConical,
  Globe,
  Home,
  Users,
  Sparkles,
  CalendarDays,
  CheckCircle2,
  FileText,
  ArrowUpRight,
  Search,
  Star,
  Orbit,
  X,
  ShieldCheck,
} from "lucide-react";
import { defaultScholarshipsPageData } from "@/lib/scholarshipsFallbackData";

const benefitIconMap = {
  tuition: Award,
  lab: FlaskConical,
  research: FlaskConical,
  mentorship: Users,
  certificate: GraduationCap,
  global: Globe,
  accommodation: Home,
};

export default function ScholarshipCatalogSection({
  sectionHeader = defaultScholarshipsPageData.programsSection,
  programs = defaultScholarshipsPageData.programs,
}) {
  const [selectedCategory, setSelectedCategory] = React.useState("All");
  const [selectedLevel, setSelectedLevel] = React.useState("All");
  const [searchQuery, setSearchQuery] = React.useState("");
  const [activeProgram, setActiveProgram] = React.useState(null);

  const activePrograms = React.useMemo(() => {
    const list =
      Array.isArray(programs) && programs.length > 0
        ? programs
        : defaultScholarshipsPageData.programs;
    return list.filter((item) => item.enabled !== false);
  }, [programs]);

  // Dynamic categories from CMS items
  const categories = React.useMemo(() => {
    const unique = Array.from(
      new Set(activePrograms.map((p) => p.category).filter(Boolean)),
    );
    return ["All", ...unique];
  }, [activePrograms]);

  const levels = ["All", "Undergraduate", "Postgraduate"];

  const filteredPrograms = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return activePrograms.filter((prog) => {
      if (selectedCategory !== "All" && prog.category !== selectedCategory) {
        return false;
      }
      if (
        selectedLevel !== "All" &&
        !(prog.level || "").toLowerCase().includes(selectedLevel.toLowerCase())
      ) {
        return false;
      }
      if (q) {
        const haystack = `${prog.title || ""} ${prog.summary || ""} ${
          prog.category || ""
        } ${prog.coverageBadge || ""}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [activePrograms, selectedCategory, selectedLevel, searchQuery]);

  // Close slide-over on Escape & lock background scroll while open
  React.useEffect(() => {
    if (!activeProgram) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") setActiveProgram(null);
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeProgram]);

  return (
    <section
      id="scholarship-catalog"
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

        {/* Filter & Search Bar */}
        <div className="mt-10 rounded-3xl border border-border/80 bg-card/85 p-4 shadow-sm sm:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            {/* Category Pills */}
            <div className="flex flex-wrap items-center gap-2">
              {categories.map((cat) => {
                const isActive = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all ${
                      isActive
                        ? "border-amber-500 bg-amber-500 text-slate-950 shadow-xs"
                        : "border-border/70 bg-background/80 text-muted-foreground hover:border-amber-500/40 hover:text-foreground"
                    }`}
                  >
                    {cat}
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

              <div className="relative min-w-[200px] flex-1 sm:w-56 sm:flex-initial">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search grants..."
                  aria-label="Search scholarship programmes"
                  className="h-9 w-full rounded-full border border-border/80 bg-background/80 pr-4 pl-9 text-xs text-foreground placeholder:text-muted-foreground focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Scholarship Programme Cards Grid (Uniform Heights, Zero Layout Shift) */}
        {filteredPrograms.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-border/80 bg-card/80 p-12 text-center">
            <Orbit className="mx-auto mb-3 h-8 w-8 text-amber-500" />
            <p className="text-sm font-medium text-muted-foreground">
              No scholarship programmes match your current filters.
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setSelectedCategory("All");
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
            {filteredPrograms.map((prog, idx) => {
              const cardKey = prog.id || prog.slug || idx;
              const benefits = Array.isArray(prog.benefits)
                ? prog.benefits
                : [];
              const hasDetails =
                (Array.isArray(prog.eligibility) &&
                  prog.eligibility.length > 0) ||
                (Array.isArray(prog.documents) && prog.documents.length > 0);

              return (
                <article
                  key={cardKey}
                  className={`flex flex-col justify-between rounded-3xl border bg-card/90 p-6 shadow-sm transition-all duration-300 sm:p-7 ${
                    prog.featured
                      ? "border-amber-500/45 shadow-[0_16px_45px_-15px_rgba(245,158,11,0.18)]"
                      : "border-border/80 hover:border-amber-500/40 hover:shadow-lg"
                  }`}
                >
                  <div>
                    {/* Top Row: Category + Level + Featured Pill */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        {prog.category && (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-[11px] font-semibold tracking-wider text-amber-600 uppercase dark:text-amber-400">
                            <Orbit className="h-3 w-3" />
                            <span>{prog.category}</span>
                          </span>
                        )}
                        {prog.level && (
                          <span className="rounded-full border border-border/80 bg-background/80 px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
                            {prog.level}
                          </span>
                        )}
                      </div>

                      {prog.featured && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-500 px-2.5 py-0.5 text-[10px] font-extrabold tracking-wider text-slate-950 uppercase">
                          <Star className="h-2.5 w-2.5 fill-slate-950" />
                          <span>Flagship</span>
                        </span>
                      )}
                    </div>

                    {/* Title & Coverage Highlight Banner */}
                    <div className="mt-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                      <h3 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                        {prog.title}
                      </h3>

                      {prog.coverageBadge && (
                        <span className="w-fit shrink-0 rounded-2xl border border-amber-500/35 bg-gradient-to-r from-amber-500/15 to-orange-500/15 px-3.5 py-1.5 text-xs font-extrabold text-amber-600 dark:text-amber-300">
                          {prog.coverageBadge}
                        </span>
                      )}
                    </div>

                    {/* Summary */}
                    {prog.summary && (
                      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                        {prog.summary}
                      </p>
                    )}

                    {/* Key Benefits Grid */}
                    {benefits.length > 0 && (
                      <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        {benefits.map((b, bIdx) => {
                          const Icon =
                            benefitIconMap[b.icon?.toLowerCase()] || Award;
                          return (
                            <div
                              key={bIdx}
                              className="flex items-center gap-2.5 rounded-xl border border-border/60 bg-background/70 px-3 py-2.5 text-xs font-medium text-foreground"
                            >
                              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400">
                                <Icon className="h-3.5 w-3.5" />
                              </div>
                              <span className="leading-snug">{b.label}</span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Card Footer: Deadline + Slide-Over Trigger + Apply CTA */}
                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-4">
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      {prog.deadline && (
                        <span className="inline-flex items-center gap-1.5">
                          <CalendarDays className="h-3.5 w-3.5 text-amber-500" />
                          <span>Due {prog.deadline}</span>
                        </span>
                      )}
                      {prog.seatsAvailable && (
                        <span className="hidden rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-medium text-foreground sm:inline">
                          {prog.seatsAvailable}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      {hasDetails && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setActiveProgram(prog)}
                          className="cursor-pointer rounded-full text-xs hover:border-amber-500/50"
                        >
                          <ShieldCheck className="mr-1.5 h-3.5 w-3.5 text-amber-500" />
                          <span>Eligibility</span>
                        </Button>
                      )}

                      <Button
                        asChild
                        size="sm"
                        className="rounded-full bg-amber-500 px-4 text-xs font-semibold text-slate-950 hover:bg-amber-400"
                      >
                        <Link
                          href={prog.applyLink || "/contact"}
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

      {/* ---------------- SLEEK ELIGIBILITY & DOCUMENTS SLIDE-OVER DRAWER ---------------- */}
      {activeProgram &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="scholarship-drawer-title"
            className="fixed inset-0 z-[100] flex justify-end"
          >
            {/* Dimmed Backdrop (Covers Navbar too so drawer stands out cleanly) */}
            <div
              onClick={() => setActiveProgram(null)}
              className="fixed inset-0 bg-slate-950/65 backdrop-blur-xs transition-opacity"
            />

            {/* Slide-Over Sheet */}
            <div className="relative z-10 flex h-full w-full max-w-lg flex-col justify-between overflow-y-auto border-l border-border/80 bg-card p-6 shadow-2xl sm:p-8">
              <div>
                {/* Drawer Top Bar */}
                <div className="flex items-start justify-between gap-4 border-b border-border/60 pb-5">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      {activeProgram.category && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/35 bg-amber-500/10 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-amber-600 uppercase dark:text-amber-400">
                          {activeProgram.category}
                        </span>
                      )}
                      {activeProgram.coverageBadge && (
                        <span className="rounded-full bg-amber-500 px-2.5 py-0.5 text-[10px] font-extrabold text-slate-950">
                          {activeProgram.coverageBadge}
                        </span>
                      )}
                    </div>

                    <h3
                      id="scholarship-drawer-title"
                      className="mt-2.5 text-xl font-extrabold tracking-tight text-foreground sm:text-2xl"
                    >
                      {activeProgram.title}
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveProgram(null)}
                    aria-label="Close eligibility drawer"
                    className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-border/80 bg-background/80 text-muted-foreground transition-colors hover:border-amber-500/50 hover:text-foreground"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* Drawer Body */}
                <div className="mt-6 space-y-6">
                  {activeProgram.summary && (
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {activeProgram.summary}
                    </p>
                  )}

                  {/* Quick Telemetry Pills */}
                  <div className="grid grid-cols-2 gap-3 rounded-2xl border border-border/70 bg-background/70 p-4 text-xs">
                    <div>
                      <p className="text-muted-foreground">Study Level</p>
                      <p className="mt-0.5 font-bold text-foreground">
                        {activeProgram.level || "All Levels"}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Intake Deadline</p>
                      <p className="mt-0.5 font-bold text-foreground">
                        {activeProgram.deadline || "Rolling Intake"}
                      </p>
                    </div>
                  </div>

                  {/* Eligibility Criteria */}
                  {Array.isArray(activeProgram.eligibility) &&
                    activeProgram.eligibility.length > 0 && (
                      <div>
                        <h4 className="text-xs font-bold tracking-wider text-foreground uppercase">
                          Eligibility Criteria
                        </h4>
                        <ul className="mt-3 space-y-2.5 text-sm text-muted-foreground">
                          {activeProgram.eligibility.map((rule, idx) => (
                            <li
                              key={idx}
                              className="flex items-start gap-2.5 rounded-xl border border-border/60 bg-background/60 p-3 text-xs leading-relaxed text-foreground sm:text-sm"
                            >
                              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                              <span>{rule}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                  {/* Required Documents */}
                  {Array.isArray(activeProgram.documents) &&
                    activeProgram.documents.length > 0 && (
                      <div>
                        <h4 className="text-xs font-bold tracking-wider text-foreground uppercase">
                          Required Documents
                        </h4>
                        <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                          {activeProgram.documents.map((doc, idx) => (
                            <li
                              key={idx}
                              className="flex items-start gap-2.5 rounded-xl border border-border/60 bg-background/60 p-3 text-xs leading-relaxed text-foreground sm:text-sm"
                            >
                              <FileText className="mt-0.5 h-4 w-4 shrink-0 text-sky-500" />
                              <span>{doc}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                </div>
              </div>

              {/* Sticky Drawer Footer CTA */}
              <div className="mt-8 flex items-center gap-3 border-t border-border/60 pt-5">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setActiveProgram(null)}
                  className="flex-1 rounded-full"
                >
                  Close
                </Button>
                <Button
                  asChild
                  className="flex-1 rounded-full bg-amber-500 font-semibold text-slate-950 hover:bg-amber-400"
                >
                  <Link
                    href={activeProgram.applyLink || "/contact"}
                    onClick={() => setActiveProgram(null)}
                    className="inline-flex items-center justify-center gap-1.5"
                  >
                    <span>Apply for Award</span>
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
