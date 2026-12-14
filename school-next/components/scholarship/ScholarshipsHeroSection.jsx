"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Award, Orbit, ArrowDown, Calculator, Sparkles } from "lucide-react";
import { defaultScholarshipsPageData } from "@/lib/scholarshipsFallbackData";

export default function ScholarshipsHeroSection({
  heroData = defaultScholarshipsPageData.hero,
}) {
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
    <section className="relative flex min-h-screen min-h-dvh w-full flex-col justify-between overflow-hidden bg-transparent px-4 pt-12 pb-8 sm:px-6 md:pt-16 md:pb-10 lg:px-8">
      {/* Ambient Solar Corona Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 left-1/2 -z-10 h-[440px] w-[720px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-400/[0.12] blur-3xl dark:bg-amber-500/[0.14]"
      />

      {/* Top Spacer for Vertical Balance */}
      <div aria-hidden="true" className="hidden sm:block" />

      {/* Center Hero Content */}
      <div className="mx-auto my-auto w-full max-w-7xl text-center">
        {/* Eyebrow Pill */}
        {eyebrow && (
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-amber-500/35 bg-card/80 px-4 py-1.5 text-xs font-semibold tracking-widest text-amber-600 uppercase shadow-xs backdrop-blur-md dark:text-amber-400">
            <Orbit className="h-3.5 w-3.5 animate-[spin_14s_linear_infinite]" />
            <span>{eyebrow}</span>
          </div>
        )}

        {/* Headline */}
        <h1 className="mx-auto max-w-4xl text-4xl leading-[1.1] font-extrabold tracking-tight text-foreground sm:text-5xl md:text-6xl">
          <span>{titlePrefix} </span>
          <span className="bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 bg-clip-text text-transparent dark:from-amber-300 dark:via-amber-400 dark:to-orange-400">
            {titleHighlight}
          </span>
        </h1>

        {/* Subtitle */}
        {subtitle && (
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            {subtitle}
          </p>
        )}

        {/* Action Buttons */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
          {primaryCtaLabel && (
            <Button
              type="button"
              size="lg"
              onClick={() => scrollToSection("scholarship-catalog")}
              className="h-11 rounded-full bg-amber-500 px-7 text-sm font-semibold text-slate-950 shadow-md shadow-amber-500/20 transition-all hover:bg-amber-400"
            >
              <Award className="mr-2 h-4 w-4" />
              <span>{primaryCtaLabel}</span>
              <ArrowDown className="ml-2 h-4 w-4" />
            </Button>
          )}

          {secondaryCtaLabel && (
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
          )}
        </div>

        {/* 3-Column Impact Telemetry Strip */}
        {stats.length > 0 && (
          <div className="mx-auto mt-12 grid max-w-3xl grid-cols-1 gap-4 sm:grid-cols-3">
            {stats.map((stat, idx) => (
              <div
                key={stat.id || idx}
                className="rounded-2xl border border-border/80 bg-card/80 px-5 py-4 shadow-sm backdrop-blur-md transition-all hover:border-amber-500/45"
              >
                <div className="flex items-center justify-center gap-1.5 text-2xl font-extrabold tracking-tight text-amber-600 sm:text-3xl dark:text-amber-400">
                  <Sparkles className="h-4 w-4 shrink-0 text-amber-500" />
                  <span>{stat.value}</span>
                </div>
                <p className="mt-1 text-xs font-medium text-muted-foreground">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bottom Scroll-to-Catalog Trigger */}
      <div className="mx-auto flex w-full max-w-7xl justify-center pt-6">
        <button
          type="button"
          onClick={() => scrollToSection("scholarship-catalog")}
          className="group inline-flex cursor-pointer flex-col items-center gap-2 text-xs font-semibold tracking-widest text-muted-foreground uppercase transition-colors hover:text-amber-600 dark:hover:text-amber-400"
        >
          <span>{scrollHint}</span>
          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-border/80 bg-card/85 shadow-sm backdrop-blur-md transition-transform duration-300 group-hover:translate-y-1 group-hover:border-amber-500/50">
            <ArrowDown className="h-4 w-4 text-amber-500" />
          </span>
        </button>
      </div>
    </section>
  );
}
