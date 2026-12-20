"use client";

import * as React from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Award, Orbit, ArrowDown, Calculator, Sparkles } from "lucide-react";
import HeroTitleReveal from "@/components/shared/HeroTitleReveal";
import { defaultScholarshipsPageData } from "@/lib/scholarshipsFallbackData";

export default function ScholarshipsHeroSection({
  heroData = defaultScholarshipsPageData.hero,
}) {
  const heroRef = React.useRef(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const contentY = useTransform(scrollYProgress, [0, 1], [0, 56]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.78], [1, 0]);
  const glowScale = useTransform(scrollYProgress, [0, 1], [1, 1.2]);

  const eyebrow = heroData?.eyebrow ?? defaultScholarshipsPageData.hero.eyebrow;
  const titlePrefix =
    heroData?.titlePrefix ?? defaultScholarshipsPageData.hero.titlePrefix;
  const titleHighlight =
    heroData?.titleHighlight ?? defaultScholarshipsPageData.hero.titleHighlight;
  const subtitle =
    heroData?.subtitle ?? defaultScholarshipsPageData.hero.subtitle;
  const primaryCtaLabel =
    heroData?.primaryCtaLabel ??
    defaultScholarshipsPageData.hero.primaryCtaLabel;
  const secondaryCtaLabel =
    heroData?.secondaryCtaLabel ??
    defaultScholarshipsPageData.hero.secondaryCtaLabel;
  const scrollHint =
    heroData?.scrollHint ?? "Scroll to Explore Scholarship Programmes";
  const stats =
    Array.isArray(heroData?.stats) && heroData.stats.length > 0
      ? heroData.stats
      : defaultScholarshipsPageData.hero.stats;

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <section
      ref={heroRef}
      className="relative flex min-h-screen min-h-dvh w-full flex-col justify-between overflow-hidden bg-transparent px-4 pt-12 pb-8 sm:px-6 md:pt-16 md:pb-10 lg:px-8"
    >
      {/* Ambient Solar Corona Glow with scroll scale */}
      <motion.div
        aria-hidden="true"
        style={{ scale: glowScale }}
        className="pointer-events-none absolute top-1/3 left-1/2 -z-10 h-[440px] w-[720px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-400/[0.12] blur-3xl dark:bg-amber-500/[0.14]"
      />

      {/* Top Spacer for Vertical Balance */}
      <div aria-hidden="true" className="hidden sm:block" />

      {/* Center Hero Content */}
      <motion.div
        style={{ y: contentY, opacity: contentOpacity }}
        className="mx-auto my-auto w-full max-w-7xl text-center"
      >
        {/* Eyebrow Pill */}
        {eyebrow && (
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="mb-5 inline-flex items-center gap-2 rounded-full border border-amber-500/35 bg-card/80 px-4 py-1.5 text-xs font-semibold tracking-widest text-amber-600 uppercase shadow-xs backdrop-blur-md dark:text-amber-400"
          >
            <Orbit className="h-3.5 w-3.5 animate-[spin_14s_linear_infinite]" />
            <span>{eyebrow}</span>
          </motion.div>
        )}

        {/* Headline */}
        <HeroTitleReveal
          prefix={titlePrefix}
          highlight={titleHighlight}
          align="center"
          className="mx-auto max-w-4xl text-4xl leading-[1.1] font-extrabold tracking-tight text-foreground sm:text-5xl md:text-6xl"
        />

        {/* Subtitle */}
        {subtitle && (
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.55,
              delay: 0.38,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg"
          >
            {subtitle}
          </motion.p>
        )}

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.5,
            delay: 0.48,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="mt-8 flex flex-wrap items-center justify-center gap-3.5"
        >
          {primaryCtaLabel && (
            <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
              <Button
                type="button"
                size="lg"
                onClick={() => scrollToSection("scholarship-catalog")}
                className="h-11 rounded-full bg-amber-500 px-7 text-sm font-semibold text-slate-950 shadow-md shadow-amber-500/20 transition-colors hover:bg-amber-400"
              >
                <Award className="mr-2 h-4 w-4" />
                <span>{primaryCtaLabel}</span>
                <ArrowDown className="ml-2 h-4 w-4" />
              </Button>
            </motion.div>
          )}

          {secondaryCtaLabel && (
            <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={() => scrollToSection("scholarship-estimator")}
                className="h-11 rounded-full border-border/80 bg-card/80 px-7 text-sm font-semibold backdrop-blur-md hover:border-amber-500/50"
              >
                <Calculator className="mr-2 h-4 w-4 text-amber-500" />
                <span>{secondaryCtaLabel}</span>
              </Button>
            </motion.div>
          )}
        </motion.div>

        {/* 3-Column Impact Telemetry Strip */}
        {stats.length > 0 && (
          <div className="mx-auto mt-12 grid max-w-3xl grid-cols-1 gap-4 sm:grid-cols-3">
            {stats.map((stat, idx) => (
              <motion.div
                key={stat.id || idx}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.5,
                  delay: 0.56 + idx * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
                whileHover={{ y: -4 }}
                className="rounded-2xl border border-border/80 bg-card/80 px-5 py-4 shadow-sm backdrop-blur-md transition-colors hover:border-amber-500/45"
              >
                <div className="flex items-center justify-center gap-1.5 text-2xl font-extrabold tracking-tight text-amber-600 sm:text-3xl dark:text-amber-400">
                  <Sparkles className="h-4 w-4 shrink-0 text-amber-500" />
                  <span>{stat.value}</span>
                </div>
                <p className="mt-1 text-xs font-medium text-muted-foreground">
                  {stat.label}
                </p>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>

      {/* Bottom Scroll-to-Catalog Trigger */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.78 }}
        className="mx-auto flex w-full max-w-7xl justify-center pt-6"
      >
        <button
          type="button"
          onClick={() => scrollToSection("scholarship-catalog")}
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
