import * as React from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  Orbit,
  Sparkles,
  ArrowDown,
  CalendarDays,
  ArrowUpRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import HeroTitleReveal from "@/components/shared/HeroTitleReveal";
import { defaultEventsHeroData } from "@/lib/eventsFallbackData";

export default function EventsHeroSection({
  heroData,
  onScrollDown,
  targetId = "events-feed",
}) {
  const heroRef = React.useRef(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const contentY = useTransform(scrollYProgress, [0, 1], [0, 56]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.78], [1, 0]);
  const glowScale = useTransform(scrollYProgress, [0, 1], [1, 1.18]);

  const eyebrow = heroData?.eyebrow ?? defaultEventsHeroData.eyebrow;
  const titleHighlight =
    heroData?.titleHighlight ?? defaultEventsHeroData.titleHighlight;
  const titleMain = heroData?.titleMain ?? defaultEventsHeroData.titleMain;
  const subtitle = heroData?.subtitle ?? defaultEventsHeroData.subtitle;
  const primaryCtaLabel =
    heroData?.primaryCtaLabel ?? defaultEventsHeroData.primaryCtaLabel;
  const primaryCtaTarget =
    heroData?.primaryCtaTarget ??
    targetId ??
    defaultEventsHeroData.primaryCtaTarget;
  const secondaryCtaLabel =
    heroData?.secondaryCtaLabel ?? defaultEventsHeroData.secondaryCtaLabel;
  const secondaryCtaLink =
    heroData?.secondaryCtaLink ?? defaultEventsHeroData.secondaryCtaLink;
  const scrollHint = heroData?.scrollHint ?? defaultEventsHeroData.scrollHint;
  const featuredStat =
    heroData?.featuredStat ?? defaultEventsHeroData.featuredStat;
  const observatory =
    heroData?.observatory ?? defaultEventsHeroData.observatory;

  const handleScrollClick = () => {
    if (typeof onScrollDown === "function") {
      onScrollDown();
      return;
    }

    const targetEl = document.getElementById(primaryCtaTarget);
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      window.scrollTo({
        top: Math.max(0, window.innerHeight - 64),
        behavior: "smooth",
      });
    }
  };

  return (
    <section
      ref={heroRef}
      className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-transparent px-4 pt-8 pb-8 sm:px-6 md:pt-10 md:pb-10 lg:px-8"
    >
      {/* ---------------- AMBIENT SOLAR CORONA & ORBITAL ACCENTS ---------------- */}
      <motion.div
        aria-hidden="true"
        style={{ scale: glowScale }}
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute top-[22%] left-1/3 h-[380px] w-[380px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-400/[0.12] blur-3xl dark:bg-amber-500/[0.14] md:h-[540px] md:w-[540px]" />
        <div className="absolute top-[52%] right-[12%] h-[320px] w-[320px] -translate-y-1/2 rounded-full bg-sky-400/[0.08] blur-3xl dark:bg-sky-500/[0.1]" />
      </motion.div>

      {/* ---------------- TOP EYEBROW & STAT BAR ---------------- */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-3"
      >
        <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-card/80 px-3.5 py-1.5 text-xs font-semibold tracking-widest text-amber-600 uppercase shadow-xs backdrop-blur-md dark:text-amber-400">
          <Orbit className="h-3.5 w-3.5 animate-[spin_12s_linear_infinite]" />
          <span>{eyebrow}</span>
        </div>

        {featuredStat && (
          <div className="hidden items-center gap-2.5 rounded-full border border-border/80 bg-card/80 px-4 py-1.5 text-xs shadow-xs backdrop-blur-md sm:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.85)]" />
            <span className="font-extrabold text-amber-600 dark:text-amber-400">
              {featuredStat.value}
            </span>
            <span className="text-muted-foreground">{featuredStat.label}</span>
          </div>
        )}
      </motion.div>

      {/* ---------------- MAIN EDITORIAL HERO CONTENT ---------------- */}
      <motion.div
        style={{ y: contentY, opacity: contentOpacity }}
        className="relative z-10 mx-auto my-auto grid w-full max-w-7xl grid-cols-1 items-center gap-12 py-10 lg:grid-cols-12"
      >
        {/* Left Column: Headline, Subtitle & Action Pills */}
        <div className="lg:col-span-7">
          <HeroTitleReveal
            prefix={titleMain}
            highlight={titleHighlight}
            highlightFirst
            align="left"
            className="text-4xl leading-[1.1] font-extrabold tracking-tight text-foreground sm:text-5xl md:text-6xl"
          />

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.55,
              delay: 0.36,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg"
          >
            {subtitle}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.5,
              delay: 0.46,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="mt-8 flex flex-wrap items-center gap-3.5"
          >
            {primaryCtaLabel && (
              <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
                <Button
                  type="button"
                  size="lg"
                  onClick={handleScrollClick}
                  className="h-11 rounded-full bg-amber-500 px-7 text-sm font-semibold text-slate-950 shadow-md shadow-amber-500/20 transition-colors hover:bg-amber-400"
                >
                  <span>{primaryCtaLabel}</span>
                  <ArrowDown className="ml-2 h-4 w-4" />
                </Button>
              </motion.div>
            )}

            {secondaryCtaLabel && (
              <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="h-11 rounded-full border-border/80 bg-card/75 px-6 text-sm font-semibold backdrop-blur-md hover:border-amber-500/50"
                >
                  <Link
                    href={secondaryCtaLink}
                    className="inline-flex items-center gap-1.5"
                  >
                    <span>{secondaryCtaLabel}</span>
                    <ArrowUpRight className="h-4 w-4 text-amber-500" />
                  </Link>
                </Button>
              </motion.div>
            )}
          </motion.div>
        </div>

        {/* Right Column: Celestial Observatory / Campus Beacon Visual */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.65, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col items-center justify-center lg:col-span-5 lg:items-end"
        >
          <motion.div
            animate={{ y: [0, -8, 0] }}
            transition={{ repeat: Infinity, duration: 5.5, ease: "easeInOut" }}
            className="relative flex h-[290px] w-[290px] items-center justify-center sm:h-[350px] sm:w-[350px]"
          >
            {/* Outer Revolving Orbit */}
            <div className="absolute inset-0 animate-[spin_28s_linear_infinite] rounded-full border border-dashed border-amber-500/40">
              <span className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full bg-amber-400 shadow-[0_0_14px_rgba(251,191,36,0.95)]" />
              <span className="absolute right-8 bottom-8 h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.9)]" />
            </div>

            {/* Middle Counter-Revolving Orbit */}
            <div className="absolute inset-7 animate-[spin_20s_linear_infinite_reverse] rounded-full border border-sky-500/30">
              <span className="absolute -bottom-1.5 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-sky-400 shadow-[0_0_12px_rgba(56,189,248,0.9)]" />
            </div>

            {/* Inner Soft Solar Halo */}
            <div className="absolute inset-14 rounded-full bg-amber-500/10 blur-xl" />

            {/* Central Solar Observatory Medallion */}
            <div className="relative flex h-48 w-48 flex-col items-center justify-center rounded-full border border-amber-500/35 bg-card/90 p-6 text-center shadow-2xl backdrop-blur-md sm:h-56 sm:w-56">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-500/15 text-amber-500">
                <Sparkles className="h-5 w-5" />
              </div>
              <p className="mt-2.5 text-[11px] font-bold tracking-widest text-amber-600 uppercase dark:text-amber-400">
                {observatory.badge}
              </p>
              <p className="mt-1 text-sm font-bold text-foreground sm:text-base">
                {observatory.seasonTitle}
              </p>
              <p className="mt-1 text-[11px] text-muted-foreground">
                {observatory.tags}
              </p>
            </div>
          </motion.div>

          {/* Floating Next-Event Pill Below Observatory */}
          {observatory.nextHighlightTitle && (
            <motion.button
              type="button"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleScrollClick}
              className="mt-3 inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-border/80 bg-card/85 px-4 py-2 text-left text-xs shadow-sm backdrop-blur-md transition-colors hover:border-amber-500/50 hover:shadow-md"
            >
              <CalendarDays className="h-3.5 w-3.5 shrink-0 text-amber-500" />
              <span className="font-semibold text-amber-600 dark:text-amber-400">
                {observatory.nextHighlightLabel}:
              </span>
              <span className="line-clamp-1 font-medium text-foreground">
                {observatory.nextHighlightTitle}
              </span>
            </motion.button>
          )}
        </motion.div>
      </motion.div>

      {/* ---------------- BOTTOM SCROLL-TO-FEED TRIGGER ---------------- */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.72 }}
        className="relative z-10 mx-auto flex w-full max-w-7xl justify-center pt-2"
      >
        <button
          type="button"
          onClick={handleScrollClick}
          className="group inline-flex cursor-pointer flex-col items-center gap-2 text-xs font-semibold tracking-widest text-muted-foreground uppercase transition-colors hover:text-amber-600 dark:hover:text-amber-400"
        >
          <span>{scrollHint}</span>
          <motion.span
            animate={{ y: [0, 5, 0] }}
            transition={{ repeat: Infinity, duration: 2.2, ease: "easeInOut" }}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-border/80 bg-card/85 shadow-sm backdrop-blur-md transition-colors group-hover:border-amber-500/50"
          >
            <ArrowDown className="h-4 w-4 text-amber-500" />
          </motion.span>
        </button>
      </motion.div>
    </section>
  );
}
