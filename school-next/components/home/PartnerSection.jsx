"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ChevronRight,
  Award,
  Sparkles,
  Building2,
  ExternalLink,
  Globe2,
} from "lucide-react";

export const defaultPartnerData = {
  eyebrow: "Global Academic Alliance",
  title: "Our University Partner",
  description:
    "Delivering internationally accredited British undergraduate and postgraduate degrees with global academic mobility and dual-recognition pathways.",
  partners: [
    {
      id: "london-met",
      tabLabel: "London Metropolitan University",
      name: "London Metropolitan University",
      subLabel: "United Kingdom • Official Academic Partner",
      logoUrl: "",
      secondaryBadge: {
        title: "UK QAA Accredited",
        subtitle: "Quality Assurance Agency Reviewed",
      },
      rankings: [
        {
          id: "rk-1",
          metric: "Top 10",
          description:
            "UK University for Teaching Quality & Student Experience",
          source: "The Times Good University Guide",
          highlight: true,
        },
        {
          id: "rk-2",
          metric: "95%",
          description:
            "Graduate Employability or Further Study Within 6 Months",
          source: "HESA Graduate Outcomes",
          highlight: false,
        },
        {
          id: "rk-3",
          metric: "180+",
          description: "Years of Higher Education Heritage in Central London",
          source: "Est. 1848 • UK",
          highlight: false,
        },
        {
          id: "rk-4",
          metric: "100%",
          description: "Direct UK Degree Award Equivalence & Credit Transfer",
          source: "Global Recognition",
          highlight: false,
        },
      ],
      footnote:
        "*Based on UK Higher Education Statistics Agency (HESA) & national university benchmarks.",
      links: [
        {
          id: "lnk-1",
          label: "Explore Partnership",
          url: "/scholarship-programs",
        },
        {
          id: "lnk-2",
          label: "Admissions & Credit Transfer",
          url: "/contact",
        },
      ],
      campusImage: {
        url: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1400&q=80",
        alt: "London Metropolitan University Academic Alliance",
        caption: "London Metropolitan University • United Kingdom",
      },
    },
  ],
};

// Elegant top-right solar orbit curve entering from the right edge
const PARTNER_ORBIT_ARC =
  "M 620 -10 C 560 95, 420 120, 310 75 C 210 35, 120 110, 35 195";

export default function PartnerSection({ partnerData }) {
  const sectionRef = React.useRef(null);
  const targetProgressRef = React.useRef(0);
  const smoothProgressRef = React.useRef(0);
  const [drawProgress, setDrawProgress] = React.useState(0);

  const eyebrow = partnerData?.eyebrow ?? defaultPartnerData.eyebrow;
  const title = partnerData?.title ?? defaultPartnerData.title;
  const description =
    partnerData?.description ?? defaultPartnerData.description;
  const partners =
    partnerData?.partners && partnerData.partners.length > 0
      ? partnerData.partners
      : defaultPartnerData.partners;

  const [activePartnerIdx, setActivePartnerIdx] = React.useState(0);

  const safeActivePartnerIdx =
    activePartnerIdx >= partners.length ? 0 : activePartnerIdx;

  const activePartner = partners[safeActivePartnerIdx] || partners[0];

  const badgeTitle =
    typeof activePartner.secondaryBadge === "string"
      ? activePartner.secondaryBadge
      : activePartner.secondaryBadge?.title;

  const badgeSubtitle =
    typeof activePartner.secondaryBadge === "object"
      ? activePartner.secondaryBadge?.subtitle
      : "";

  const campusImageUrl =
    typeof activePartner.campusImage === "string"
      ? activePartner.campusImage
      : activePartner.campusImage?.url;

  const campusImageAlt =
    typeof activePartner.campusImage === "object" &&
    activePartner.campusImage?.alt
      ? activePartner.campusImage.alt
      : `${activePartner.name} Campus`;

  const campusImageCaption =
    typeof activePartner.campusImage === "object" &&
    activePartner.campusImage?.caption
      ? activePartner.campusImage.caption
      : `${activePartner.name}${
          activePartner.subLabel ? ` • ${activePartner.subLabel}` : ""
        }`;

  // Scroll-linked drawing for the top-right solar ribbon
  React.useEffect(() => {
    let frameId;

    const handleScroll = () => {
      if (!sectionRef.current) return;
      const rect = sectionRef.current.getBoundingClientRect();
      const windowHeight = window.innerHeight;

      const startTrigger = windowHeight * 0.88;
      const endTrigger = windowHeight * 0.25;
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

  return (
    <section
      ref={sectionRef}
      className="relative z-20 overflow-hidden border-t border-border/50 bg-background pt-16 pb-0 md:pt-24"
    >
      {/* ---------------- TOP-RIGHT SCROLL-DRAWN SOLAR RIBBON (NO DOTTED TRACK) ---------------- */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 z-0 w-[340px] sm:w-[480px] md:w-[600px]"
      >
        <svg viewBox="0 0 600 220" fill="none" className="h-auto w-full">
          <defs>
            <linearGradient
              id="partnerSolarArc"
              x1="100%"
              y1="0%"
              x2="0%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.85" />
              <stop offset="55%" stopColor="#d97706" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#64748b" stopOpacity="0.05" />
            </linearGradient>
          </defs>

          <path
            d={PARTNER_ORBIT_ARC}
            stroke="url(#partnerSolarArc)"
            strokeWidth="3"
            strokeLinecap="round"
            pathLength="1"
            strokeDasharray="1"
            style={{
              strokeDashoffset: 1 - drawProgress,
            }}
          />
        </svg>
      </div>

      {/* Subtle Ambient Solar Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-24 -left-32 h-80 w-80 rounded-full bg-amber-500/[0.06] blur-3xl"
      />

      {/* ---------------- MAIN CONTENT CONTAINER ---------------- */}
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-2xl">
          {eyebrow && (
            <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3.5 py-1 text-xs font-semibold tracking-widest text-amber-600 uppercase dark:text-amber-400">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{eyebrow}</span>
            </div>
          )}

          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl md:text-5xl">
            {title}
          </h2>

          <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
            {description}
          </p>

          {/* Multi-Partner Switcher (Appears automatically when >1 partner exists in CMS) */}
          {partners.length > 1 && (
            <div
              role="tablist"
              aria-label="Academic partners"
              className="mt-6 inline-flex flex-wrap gap-2 rounded-full border border-border bg-card/80 p-1.5 shadow-inner backdrop-blur-md"
            >
              {partners.map((partner, idx) => {
                const isActive = idx === safeActivePartnerIdx;
                return (
                  <button
                    key={partner.id || idx}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActivePartnerIdx(idx)}
                    className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-medium transition-all ${
                      isActive
                        ? "bg-foreground text-background shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {partner.tabLabel || partner.name}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* ---------------- TWO-COLUMN PARTNER IDENTITY + RANKING MATRIX ---------------- */}
        <div className="mt-12 grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
          {/* LEFT COLUMN (4 cols): Accreditation Badge + Partner Identity Card */}
          <div className="flex flex-col justify-between gap-5 lg:col-span-4">
            {badgeTitle && (
              <div className="inline-flex w-fit items-center gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/[0.06] px-4 py-3 shadow-xs backdrop-blur-md">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 shadow-sm">
                  <Award className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-extrabold tracking-wider text-foreground uppercase">
                    {badgeTitle}
                  </p>
                  {badgeSubtitle && (
                    <p className="text-[11px] text-muted-foreground">
                      {badgeSubtitle}
                    </p>
                  )}
                </div>
              </div>
            )}

            <div className="relative flex-1 overflow-hidden rounded-2xl border border-border/80 bg-card/90 p-6 shadow-md backdrop-blur-md">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-10 -bottom-10 h-32 w-32 rounded-full bg-amber-500/10 blur-2xl"
              />

              {activePartner.logoUrl ? (
                <div className="flex h-full flex-col justify-between gap-5">
                  <div className="relative h-16 w-44">
                    <Image
                      src={activePartner.logoUrl}
                      alt={activePartner.name}
                      fill
                      sizes="176px"
                      className="object-contain object-left"
                    />
                  </div>
                  <div>
                    <h3 className="text-lg font-extrabold tracking-tight text-foreground sm:text-xl">
                      {activePartner.name}
                    </h3>
                    {activePartner.subLabel && (
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Globe2 className="h-3.5 w-3.5 shrink-0 text-amber-500" />
                        <span>{activePartner.subLabel}</span>
                      </p>
                    )}
                  </div>
                </div>
              ) : (
                <div className="flex h-full flex-col justify-between gap-5">
                  <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-400">
                    <Building2 className="h-7 w-7" />
                    <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.9)]" />
                  </div>

                  <div>
                    <h3 className="text-lg font-extrabold tracking-tight text-foreground sm:text-xl">
                      {activePartner.name}
                    </h3>
                    {activePartner.subLabel && (
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Globe2 className="h-3.5 w-3.5 shrink-0 text-amber-500" />
                        <span>{activePartner.subLabel}</span>
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT COLUMN (8 cols): Ranking & Accreditation Matrix */}
          <div className="flex flex-col justify-between lg:col-span-8">
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 md:grid-cols-4">
              {(activePartner.rankings || []).map((item, idx) => {
                const rankingText = item.description || item.label || "";
                return (
                  <div
                    key={item.id || idx}
                    className={`group flex flex-col justify-between rounded-2xl border p-4 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:shadow-lg ${
                      item.highlight
                        ? "border-amber-500/40 bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 text-white shadow-md"
                        : "border-border/80 bg-card/90 text-foreground hover:border-amber-500/40"
                    }`}
                  >
                    <div>
                      <p
                        className={`text-2xl font-extrabold tracking-tight sm:text-3xl ${
                          item.highlight
                            ? "text-amber-400"
                            : "text-foreground transition-colors group-hover:text-amber-600 dark:group-hover:text-amber-400"
                        }`}
                      >
                        {item.metric}
                      </p>
                      {rankingText && (
                        <p
                          className={`mt-2 text-xs leading-relaxed font-medium ${
                            item.highlight
                              ? "text-slate-200"
                              : "text-muted-foreground"
                          }`}
                        >
                          {rankingText}
                        </p>
                      )}
                    </div>

                    {item.source && (
                      <p
                        className={`mt-4 border-t pt-2 text-[10px] font-semibold tracking-wider uppercase ${
                          item.highlight
                            ? "border-white/15 text-amber-300/80"
                            : "border-border/60 text-muted-foreground/80"
                        }`}
                      >
                        {item.source}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="mt-5 flex flex-col justify-between gap-4 border-t border-border/60 pt-4 sm:flex-row sm:items-center">
              {activePartner.links && activePartner.links.length > 0 && (
                <div className="flex flex-wrap items-center gap-6">
                  {activePartner.links.map((link, idx) => {
                    const destination =
                      link.url || link.to || "//scholarships";
                    const isExternal = /^https?:\/\//i.test(destination);

                    return isExternal ? (
                      <a
                        key={link.id || idx}
                        href={destination}
                        target="_blank"
                        rel="noreferrer"
                        className="group inline-flex items-center gap-1.5 text-xs font-bold tracking-widest text-foreground uppercase transition-colors hover:text-amber-600 dark:hover:text-amber-400"
                      >
                        <span>{link.label}</span>
                        <ExternalLink className="h-3.5 w-3.5 text-amber-500 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </a>
                    ) : (
                      <Link
                        key={link.id || idx}
                        href={destination}
                        className="group inline-flex items-center gap-1.5 text-xs font-bold tracking-widest text-foreground uppercase transition-colors hover:text-amber-600 dark:hover:text-amber-400"
                      >
                        <span>{link.label}</span>
                        <ChevronRight className="h-4 w-4 text-amber-500 transition-transform duration-300 group-hover:translate-x-1" />
                      </Link>
                    );
                  })}
                </div>
              )}

              {activePartner.footnote && (
                <p className="text-[11px] text-muted-foreground sm:text-right">
                  {activePartner.footnote}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ---------------- FULL-WIDTH PANORAMIC CAMPUS IMAGE ---------------- */}
      {campusImageUrl && (
        <div className="relative mt-14 h-[260px] w-full overflow-hidden border-t border-border/60 sm:h-[340px] md:h-[420px]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-10 h-16 bg-gradient-to-b from-background via-background/60 to-transparent"
          />

          <Image
            src={campusImageUrl}
            alt={campusImageAlt}
            fill
            sizes="100vw"
            className="object-cover object-center"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-20 bg-gradient-to-t from-slate-950/60 to-transparent"
          />

          {campusImageCaption && (
            <div className="absolute right-4 bottom-4 z-10 inline-flex items-center gap-2 rounded-full border border-white/15 bg-slate-950/80 px-4 py-1.5 text-[11px] font-medium text-white shadow-lg backdrop-blur-md sm:right-8">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
              <span>{campusImageCaption}</span>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
