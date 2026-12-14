"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import {
  GraduationCap,
  Plane,
  Home,
  Wallet,
  Award,
  Sparkles,
  CheckCircle2,
  ArrowUpRight,
  ArrowRight,
  Orbit,
} from "lucide-react";

const MAX_VISIBLE_PROGRAMS = 3;

const benefitIconMap = {
  tuition: GraduationCap,
  visa: Plane,
  accommodation: Home,
  living: Wallet,
  merit: Award,
  default: CheckCircle2,
};

const badgeToneClasses = {
  amber:
    "border-amber-500/40 bg-amber-500/15 text-amber-700 dark:text-amber-300",
  emerald:
    "border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  sky: "border-sky-500/40 bg-sky-500/15 text-sky-700 dark:text-sky-300",
  slate: "border-border/70 bg-background/80 text-muted-foreground",
};

export const defaultScholarshipData = {
  eyebrow: "Merit & Financial Aid",
  titleBold: "Scholarship",
  titleLight: "Programmes",
  subtitle:
    "Seize the opportunity to become part of our comprehensive scholarship ecosystem, designed to reward academic excellence, leadership, and global ambition.",
  viewAllLabel: "View All Scholarships",
  viewAllLink: "/scholarship-programs",
  summaryBullets: [
    "International Student House (ISH) & Partner University Scholarship Programme",
    "Full-Fledged Postgraduate Merit Scholarship",
    "Attitude, Academics & Attendance (AAA) Undergraduate Scholarship",
  ],
  programs: [
    {
      id: "sch-1",
      featured: true,
      badges: [
        { id: "b-1", label: "International Pathway", tone: "slate" },
        { id: "b-2", label: "Full Residential Aid", tone: "amber" },
      ],
      badgeTop: "UNIVERSITY PARTNER",
      badgeMain: "GLOBAL EXCHANGE",
      badgeSub: "UK Residential Fellowship",
      logoUrl: "",
      title:
        "International Student House (ISH) & Partner University Scholarship Programme",
      description:
        "A prestigious global scholarship initiative enabling top-performing graduates to pursue postgraduate studies at an international level, covering comprehensive residential and academic support",
      highlightText: "worth Rs. 1.5 Crore.",
      benefits: [
        { id: "b1", icon: "tuition", label: "Tuition Fees" },
        { id: "b2", icon: "visa", label: "Visa Fees" },
        { id: "b3", icon: "accommodation", label: "Accommodation" },
        { id: "b4", icon: "living", label: "Living Expenses" },
      ],
      ctaLabel: "Explore Eligibility",
      ctaLink: "/scholarship-programs",
    },
    {
      id: "sch-2",
      featured: false,
      badges: [
        { id: "b-3", label: "Postgraduate Merit", tone: "slate" },
        { id: "b-4", label: "100% Waiver", tone: "amber" },
      ],
      badgeTop: "FULL-FLEDGED",
      badgeMain: "POSTGRADUATE",
      badgeSub: "2026 Cohort",
      logoUrl: "",
      title: "Full-Fledged Postgraduate Scholarship",
      description:
        "We award exceptional graduates with a full-fledged Master's Programme Scholarship across our postgraduate computing and management faculties with",
      highlightText: "100% Tuition Coverage.",
      benefits: [
        { id: "b5", icon: "tuition", label: "100% Tuition Fees" },
        { id: "b6", icon: "merit", label: "Research & Career Mentorship" },
      ],
      ctaLabel: "Apply for Merit Aid",
      ctaLink: "/contact",
    },
    {
      id: "sch-3",
      featured: false,
      badges: [
        { id: "b-5", label: "Undergraduate Excellence", tone: "slate" },
        { id: "b-6", label: "Merit Renewal", tone: "emerald" },
      ],
      badgeTop: "AAA",
      badgeMain: "Scholarship",
      badgeSub: "Attitude • Academics • Attendance",
      logoUrl: "",
      title: "The Attitude, Academics & Attendance (AAA) Scholarship",
      description:
        "We provide up to 10% of students from each intake with Undergraduate Scholarships awarded on the basis of Attitude, Academics, and Attendance with",
      highlightText: "Up to 100% First-Year Waiver.",
      benefits: [
        { id: "b7", icon: "tuition", label: "Tuition Fee Waiver" },
        { id: "b8", icon: "merit", label: "Annual Merit Renewal" },
      ],
      ctaLabel: "View AAA Criteria",
      ctaLink: "/scholarship-programs",
    },
  ],
};

const SCHOLARSHIP_LEFT_WAVE =
  "M -20 40 C 90 120, 45 260, 145 340 C 225 405, 165 520, 60 580";

export default function ScholarshipSection({ scholarshipData }) {
  const sectionRef = React.useRef(null);
  const targetProgressRef = React.useRef(0);
  const smoothProgressRef = React.useRef(0);
  const [drawProgress, setDrawProgress] = React.useState(0);

  const eyebrow = scholarshipData?.eyebrow ?? defaultScholarshipData.eyebrow;
  const titleBold =
    scholarshipData?.titleBold ?? defaultScholarshipData.titleBold;
  const titleLight =
    scholarshipData?.titleLight ?? defaultScholarshipData.titleLight;
  const subtitle = scholarshipData?.subtitle ?? defaultScholarshipData.subtitle;
  const viewAllLabel =
    scholarshipData?.viewAllLabel || defaultScholarshipData.viewAllLabel;
  const viewAllLink =
    scholarshipData?.viewAllLink || defaultScholarshipData.viewAllLink;
  const summaryBullets =
    scholarshipData?.summaryBullets ?? defaultScholarshipData.summaryBullets;

  const programs =
    scholarshipData?.programs && scholarshipData.programs.length > 0
      ? scholarshipData.programs
      : defaultScholarshipData.programs;

  const visiblePrograms = programs.slice(0, MAX_VISIBLE_PROGRAMS);

  React.useEffect(() => {
    let frameId;

    const handleScroll = () => {
      if (!sectionRef.current) return;
      const rect = sectionRef.current.getBoundingClientRect();
      const windowHeight = window.innerHeight;

      const startTrigger = windowHeight * 0.88;
      const endTrigger = windowHeight * 0.2;
      const raw =
        (startTrigger - rect.top) / Math.max(1, startTrigger - endTrigger);
      targetProgressRef.current = Math.min(1, Math.max(0, raw));
    };

    const animate = () => {
      const diff = targetProgressRef.current - smoothProgressRef.current;
      if (Math.abs(diff) > 0.0005) {
        smoothProgressRef.current += diff * 0.07;
        setDrawProgress(smoothProgressRef.current);
      }
      frameId = requestAnimationFrame(animate);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll);
    frameId = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
      cancelAnimationFrame(frameId);
    };
  }, []);

  const resolveCardBadges = (program) => {
    if (Array.isArray(program.badges) && program.badges.length > 0) {
      return program.badges.filter((b) => b?.label);
    }
    const fallback = [];
    if (program.tag) {
      fallback.push({ id: "tag", label: program.tag, tone: "slate" });
    }
    if (program.badge) {
      fallback.push({ id: "badge", label: program.badge, tone: "amber" });
    }
    return fallback;
  };

  return (
    <section
      ref={sectionRef}
      className="relative z-20 overflow-hidden border-t border-border/50 bg-background py-16 md:py-24"
    >
      {/* ---------------- LEFT-EDGE SCROLL-DRAWN SOLAR RIBBON ---------------- */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-10 left-0 z-0 w-[180px] sm:w-[240px]"
      >
        <svg viewBox="0 0 240 600" fill="none" className="h-auto w-full">
          <defs>
            <linearGradient
              id="scholarshipLeftGradient"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.8" />
              <stop offset="55%" stopColor="#38bdf8" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#64748b" stopOpacity="0.05" />
            </linearGradient>
          </defs>

          <path
            d={SCHOLARSHIP_LEFT_WAVE}
            stroke="url(#scholarshipLeftGradient)"
            strokeWidth="3.5"
            strokeLinecap="round"
            pathLength="1"
            strokeDasharray="1"
            style={{
              strokeDashoffset: 1 - drawProgress,
            }}
          />
        </svg>
      </div>

      {/* ---------------- RIGHT-SIDE SUBTLE CELESTIAL DOME SILHOUETTE ---------------- */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-6 right-6 z-0 hidden opacity-45 lg:block"
      >
        <div className="relative h-64 w-64 rounded-full border border-dashed border-amber-500/25">
          <div className="absolute inset-6 rounded-full border border-foreground/10" />
          <div className="absolute inset-14 rounded-full bg-amber-500/5 blur-xl" />
          <span className="absolute top-0 left-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.85)]" />
        </div>
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* ---------------- SECTION HEADER & SUMMARY BULLETS ---------------- */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            {eyebrow && (
              <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3.5 py-1 text-xs font-semibold tracking-widest text-amber-600 uppercase dark:text-amber-400">
                <Sparkles className="h-3.5 w-3.5" />
                <span>{eyebrow}</span>
              </div>
            )}

            <h2 className="text-3xl tracking-tight text-foreground sm:text-4xl md:text-5xl">
              <span className="font-extrabold">{titleBold}</span>{" "}
              <span className="font-light text-muted-foreground">
                {titleLight}
              </span>
            </h2>

            {subtitle && (
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
                {subtitle}
              </p>
            )}

            {summaryBullets && summaryBullets.length > 0 && (
              <ul className="mt-5 space-y-2">
                {summaryBullets.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-xs font-medium text-foreground/90 sm:text-sm"
                  >
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.8)]" />
                    <span>{typeof item === "string" ? item : item?.text}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="hidden lg:block">
            <Button
              asChild
              variant="outline"
              size="default"
              className="rounded-full border-amber-500/40 bg-card/85 px-6 font-semibold text-foreground shadow-xs backdrop-blur-md transition-all hover:border-amber-500 hover:bg-amber-500/10 hover:text-amber-600 dark:hover:text-amber-400"
            >
              <Link
                href={viewAllLink}
                className="inline-flex items-center gap-2"
              >
                <span>{viewAllLabel}</span>
                <ArrowRight className="h-4 w-4 text-amber-500" />
              </Link>
            </Button>
          </div>
        </div>

        {/* ---------------- 3-COLUMN SCHOLARSHIP CARDS GRID ---------------- */}
        <div className="mt-12 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
          {visiblePrograms.map((program, idx) => {
            const topBadges = resolveCardBadges(program);
            const bodyText = program.description || program.subtitle || "";
            const hasEmblemText =
              program.badgeTop || program.badgeMain || program.badgeSub;
            const benefits = program.benefits || [];

            return (
              <article
                key={program.id || idx}
                className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl border bg-card/90 p-6 shadow-sm backdrop-blur-md transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl sm:p-7 ${
                  program.featured
                    ? "border-amber-500/40 ring-1 ring-amber-500/15"
                    : "border-border/80 hover:border-amber-500/40"
                }`}
              >
                {/* Top Solar Highlight Bar on Featured Card */}
                {program.featured && (
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-amber-400 via-orange-500 to-amber-400"
                  />
                )}

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-12 -right-12 h-32 w-32 rounded-full border border-dashed border-amber-500/20 transition-transform duration-500 group-hover:scale-110"
                />

                <div>
                  {/* Multiple Top Pill Badges Above Emblem & Title */}
                  {topBadges.length > 0 && (
                    <div className="mb-5 flex flex-wrap items-center gap-2">
                      {topBadges.map((bdg, bdgIdx) => {
                        const toneCls =
                          badgeToneClasses[bdg.tone] || badgeToneClasses.slate;
                        return (
                          <span
                            key={bdg.id || bdgIdx}
                            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold tracking-wide ${toneCls}`}
                          >
                            <Orbit className="h-3 w-3 shrink-0 text-amber-500" />
                            <span>{bdg.label}</span>
                          </span>
                        );
                      })}
                    </div>
                  )}

                  {/* Scholarship Emblem / Lockup Area */}
                  {(program.logoUrl || hasEmblemText) && (
                    <div className="mb-6 flex min-h-[84px] items-center rounded-xl border border-border/60 bg-background/70 px-4 py-3.5">
                      {program.logoUrl ? (
                        <div className="relative h-14 w-40">
                          <Image
                            src={program.logoUrl}
                            alt={program.title}
                            fill
                            sizes="160px"
                            className="object-contain object-left"
                          />
                        </div>
                      ) : (
                        <div className="flex items-center gap-3.5">
                          <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-dashed border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-400">
                            <Award className="h-5 w-5" />
                            <span className="absolute -top-0.5 right-0.5 h-2 w-2 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.9)]" />
                          </div>
                          <div>
                            {program.badgeTop && (
                              <p className="text-[10px] font-bold tracking-widest text-amber-600 uppercase dark:text-amber-400">
                                {program.badgeTop}
                              </p>
                            )}
                            {program.badgeMain && (
                              <p className="text-lg leading-tight font-extrabold tracking-tight text-foreground">
                                {program.badgeMain}
                              </p>
                            )}
                            {program.badgeSub && (
                              <p className="text-[11px] text-muted-foreground">
                                {program.badgeSub}
                              </p>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Scholarship Title */}
                  <h3 className="text-lg leading-snug font-bold tracking-tight text-foreground sm:text-xl">
                    {program.title}
                  </h3>

                  {/* Description + Bold Value Highlight */}
                  {(bodyText || program.highlightText) && (
                    <p className="mt-3 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                      {bodyText}{" "}
                      {program.highlightText && (
                        <strong className="font-semibold text-amber-600 dark:text-amber-400">
                          {program.highlightText}
                        </strong>
                      )}
                    </p>
                  )}
                </div>

                {/* Bottom Covered Benefits Icon Strip + Action Link */}
                <div className="mt-7 border-t border-border/60 pt-5">
                  {benefits.length > 0 &&
                    (() => {
                      const MAX_CARD_BENEFITS = 4;
                      const hasOverflow = benefits.length > MAX_CARD_BENEFITS;
                      const displayedBenefits = hasOverflow
                        ? benefits.slice(0, MAX_CARD_BENEFITS - 1)
                        : benefits;
                      const remainingCount =
                        benefits.length - (MAX_CARD_BENEFITS - 1);

                      const gridColsClass =
                        displayedBenefits.length === 1
                          ? "grid-cols-1"
                          : displayedBenefits.length === 3 && !hasOverflow
                            ? "grid-cols-3"
                            : "grid-cols-2";

                      return (
                        <div className={`grid gap-2.5 ${gridColsClass}`}>
                          {displayedBenefits.map((benefit, bIdx) => {
                            const IconComponent =
                              benefitIconMap[benefit.icon] ||
                              benefitIconMap.default;
                            return (
                              <div
                                key={benefit.id || bIdx}
                                className="flex min-w-0 flex-col items-center justify-center rounded-xl border border-border/50 bg-background/65 px-2.5 py-2.5 text-center transition-colors group-hover:border-amber-500/30"
                              >
                                <IconComponent className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                                <span className="mt-1.5 w-full break-words text-[11px] leading-tight font-medium text-muted-foreground">
                                  {benefit.label}
                                </span>
                              </div>
                            );
                          })}

                          {hasOverflow && (
                            <Link
                              href={program.ctaLink || "/scholarship-programs"}
                              className="flex min-w-0 flex-col items-center justify-center rounded-xl border border-dashed border-amber-500/40 bg-amber-500/10 px-2.5 py-2.5 text-center transition-colors hover:bg-amber-500/15"
                            >
                              <span className="text-sm font-extrabold text-amber-600 dark:text-amber-400">
                                +{remainingCount}
                              </span>
                              <span className="mt-1 text-[11px] leading-tight font-medium text-amber-700 dark:text-amber-300">
                                More Benefits
                              </span>
                            </Link>
                          )}
                        </div>
                      );
                    })()}

                  {program.ctaLabel && (
                    <div className="mt-5 flex justify-end">
                      <Link
                        href={program.ctaLink || "/scholarship-programs"}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-foreground transition-colors hover:text-amber-600 dark:hover:text-amber-400"
                      >
                        <span>{program.ctaLabel}</span>
                        <ArrowUpRight className="h-3.5 w-3.5 text-amber-500 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </Link>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        {/* Mobile / Tablet Bottom View-All CTA */}
        <div className="mt-10 flex justify-center lg:hidden">
          <Button
            asChild
            variant="outline"
            size="lg"
            className="rounded-full border-amber-500/40 bg-card/85 px-8 font-semibold text-foreground shadow-sm backdrop-blur-md transition-all hover:border-amber-500 hover:bg-amber-500/10 hover:text-amber-600 dark:hover:text-amber-400"
          >
            <Link href={viewAllLink} className="inline-flex items-center gap-2">
              <span>{viewAllLabel}</span>
              <ArrowRight className="h-4 w-4 text-amber-500" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
