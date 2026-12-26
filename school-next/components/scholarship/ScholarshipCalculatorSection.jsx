"use client";

import * as React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Calculator,
  Sparkles,
  Award,
  ArrowUpRight,
  CheckCircle2,
} from "lucide-react";
import { defaultScholarshipsPageData } from "@/lib/scholarshipsFallbackData";

export default function ScholarshipCalculatorSection({
  calculatorConfig = defaultScholarshipsPageData.calculator,
  programs = defaultScholarshipsPageData.programs,
}) {
  const rawMinScore = Number(calculatorConfig?.minScore);
  const rawMaxScore = Number(calculatorConfig?.maxScore);
  const minScore = Number.isFinite(rawMinScore)
    ? Math.max(0, Math.min(99, rawMinScore))
    : 50;
  const maxScore = Number.isFinite(rawMaxScore)
    ? Math.max(minScore + 1, Math.min(100, rawMaxScore))
    : 100;

  const clampToRange = (value) =>
    Math.max(minScore, Math.min(maxScore, Number(value) || 0));

  const [studyLevel, setStudyLevel] = React.useState("Undergraduate");
  const [scorePercent, setScorePercent] = React.useState(() => clampToRange(82));

  React.useEffect(() => {
    setScorePercent((prev) =>
      Math.max(minScore, Math.min(maxScore, prev)),
    );
  }, [minScore, maxScore]);

  const baseTuition = Number(calculatorConfig?.baseAnnualTuitionNpr) || 320000;
  const benefitLabel =
    calculatorConfig?.benefitLabel ||
    "Estimated Annual Tuition Benefit";
  const matchLabelPrefix =
    calculatorConfig?.matchLabelPrefix || "Top Match";
  const eligibleAwardsLabel =
    calculatorConfig?.eligibleAwardsLabel || "Eligible Awards at Your Score:";
  const resultCtaLabel =
    calculatorConfig?.resultCtaLabel || "Request Official Assessment";
  const resultCtaLink = calculatorConfig?.resultCtaLink || "/contact";
  const belowDefaults = defaultScholarshipsPageData.calculator.belowThreshold;
  const belowThreshold = {
    ...belowDefaults,
    ...(calculatorConfig?.belowThreshold || {}),
  };
  const belowMessage = String(belowThreshold.message || "")
    .replaceAll("{minScore}", String(minScore))
    .replaceAll("{maxScore}", String(maxScore));

  const gpaEquivalent = ((scorePercent / 100) * 4).toFixed(2);

  const meritBands = React.useMemo(() => {
    const list = Array.isArray(calculatorConfig?.meritBands)
      ? calculatorConfig.meritBands
      : [];
    const toNum = (val, fallback) => {
      if (val === "" || val === null || val === undefined) return fallback;
      const num = Number(val);
      return Number.isFinite(num) ? num : fallback;
    };
    return list
      .map((band) => ({
        min: Math.max(0, Math.min(100, toNum(band.minScore, 0))),
        max: Math.max(0, Math.min(100, toNum(band.maxScore, 100))),
        waiver: Math.max(0, Math.min(100, toNum(band.waiverPercent, 0))),
        label: band.label || "",
        resultMessage: band.resultMessage || "",
      }))
      .filter((band) => band.max >= band.min);
  }, [calculatorConfig?.meritBands]);

  const matchingBand = React.useMemo(() => {
    if (meritBands.length === 0) return null;
    return (
      meritBands
        .filter(
          (band) => scorePercent >= band.min && scorePercent <= band.max,
        )
        .sort((a, b) => b.waiver - a.waiver)[0] || null
    );
  }, [meritBands, scorePercent]);

  const usesMeritBands = meritBands.length > 0;

  const matchingPrograms = React.useMemo(() => {
    const list =
      Array.isArray(programs) && programs.length > 0
        ? programs
        : defaultScholarshipsPageData.programs;

    return list
      .filter((p) => p.enabled !== false)
      .filter((p) =>
        (p.level || "").toLowerCase().includes(studyLevel.toLowerCase()),
      )
      .filter((p) => scorePercent >= (Number(p.minGpaPercent) || 0))
      .sort(
        (a, b) =>
          (Number(b.coveragePercent) || 0) - (Number(a.coveragePercent) || 0),
      );
  }, [programs, studyLevel, scorePercent]);

  const bestMatch = matchingPrograms[0] || null;
  const maxProgramWaiver = bestMatch
    ? Number(bestMatch.coveragePercent) || 0
    : 0;
  const maxWaiverPercent = usesMeritBands
    ? matchingBand
      ? matchingBand.waiver
      : 0
    : maxProgramWaiver;
  const hasResult = usesMeritBands ? Boolean(matchingBand) : Boolean(bestMatch);
  const estimatedAnnualSavings = Math.round(
    (baseTuition * maxWaiverPercent) / 100,
  );

  const gpaAt = (value) => ((value / 100) * 4).toFixed(1);
  const midScore = Math.round((minScore + maxScore) / 2);

  return (
    <section
      id="scholarship-estimator"
      className="relative z-20 scroll-mt-16 border-t border-border/60 bg-background py-16 md:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl border border-amber-500/35 bg-gradient-to-br from-amber-500/[0.08] via-card to-sky-500/[0.06] p-6 shadow-xl sm:p-10">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            {/* Left 6 Cols: Controls */}
            <div className="lg:col-span-6">
              <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-amber-500/35 bg-amber-500/10 px-3.5 py-1 text-xs font-semibold tracking-widest text-amber-600 uppercase dark:text-amber-400">
                <Calculator className="h-3.5 w-3.5" />
                <span>
                  {calculatorConfig?.eyebrow || "Instant Eligibility Preview"}
                </span>
              </div>

              <h2 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                {calculatorConfig?.title || "Solar Merit & Aid Estimator"}
              </h2>

              <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                {calculatorConfig?.subtitle}
              </p>

              {/* Level Selector */}
              <div className="mt-6">
                <label className="mb-2 block text-xs font-bold tracking-wider text-foreground uppercase">
                  1. Select Study Level
                </label>
                <div className="inline-flex rounded-full border border-border/80 bg-background/85 p-1">
                  {["Undergraduate", "Postgraduate"].map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setStudyLevel(lvl)}
                      className={`cursor-pointer rounded-full px-5 py-2 text-xs font-semibold transition-all ${
                        studyLevel === lvl
                          ? "bg-amber-500 text-slate-950 shadow-xs"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              {/* Percentage / GPA Slider */}
              <div className="mt-6">
                <div className="mb-2 flex items-center justify-between">
                  <label
                    htmlFor="scholarship-score-slider"
                    className="text-xs font-bold tracking-wider text-foreground uppercase"
                  >
                    2. Qualifying Academic Score
                  </label>
                  <span className="rounded-full border border-amber-500/35 bg-amber-500/10 px-3 py-0.5 font-mono text-xs font-bold text-amber-600 dark:text-amber-300">
                    {scorePercent}% (~{gpaEquivalent} GPA)
                  </span>
                </div>

                <input
                  id="scholarship-score-slider"
                  type="range"
                  min={minScore}
                  max={maxScore}
                  step={1}
                  value={scorePercent}
                  onChange={(e) => setScorePercent(Number(e.target.value))}
                  className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-muted accent-amber-500"
                />

                <div className="mt-1.5 flex justify-between text-[11px] text-muted-foreground">
                  <span>
                    {minScore}% ({gpaAt(minScore)} GPA)
                  </span>
                  <span>
                    {midScore}% ({gpaAt(midScore)} GPA)
                  </span>
                  <span>
                    {maxScore}% ({gpaAt(maxScore)} GPA)
                  </span>
                </div>
              </div>
            </div>

            {/* Right 6 Cols: Live Result Card */}
            <div className="lg:col-span-6">
              <div className="rounded-2xl border border-border/85 bg-background/90 p-6 shadow-lg backdrop-blur-md sm:p-7">
                {hasResult ? (
                  <>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-emerald-600 uppercase dark:text-emerald-400">
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>
                          {usesMeritBands
                            ? matchingBand?.label ||
                              `Merit Award (${matchingBand?.min}%–${matchingBand?.max}%)`
                            : `${matchingPrograms.length} Matching ${
                                matchingPrograms.length === 1
                                  ? "Programme"
                                  : "Programmes"
                              }`}
                        </span>
                      </span>
                      <span className="rounded-full bg-amber-500/15 px-3 py-1 text-xs font-extrabold text-amber-600 dark:text-amber-300">
                        Up to {maxWaiverPercent}% Waiver
                      </span>
                    </div>

                    <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/[0.07] p-4">
                      <p className="text-xs text-muted-foreground">
                        {benefitLabel}
                      </p>
                      <p className="mt-1 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                        NPR {estimatedAnnualSavings.toLocaleString()}
                        <span className="text-xs font-normal text-muted-foreground">
                          {" "}
                          / year
                        </span>
                      </p>
                      <p className="mt-1 text-xs font-medium text-amber-600 dark:text-amber-400">
                        {usesMeritBands
                          ? matchingBand?.resultMessage ||
                            `${matchLabelPrefix}: ${matchingBand?.label || "Merit Award"} (${matchingBand?.min}%–${matchingBand?.max}%)`
                          : `${matchLabelPrefix}: ${bestMatch.title}`}
                      </p>
                    </div>

                    {matchingPrograms.length > 0 && (
                      <div className="mt-4 space-y-2">
                        <p className="text-[11px] font-bold tracking-wider text-muted-foreground uppercase">
                          {eligibleAwardsLabel}
                        </p>
                        {matchingPrograms.slice(0, 3).map((m) => (
                          <div
                            key={m.id}
                            className="flex items-center justify-between rounded-lg border border-border/60 bg-card/80 px-3 py-2 text-xs"
                          >
                            <span className="flex items-center gap-2 font-medium text-foreground">
                              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                              <span>{m.title}</span>
                            </span>
                            <span className="font-semibold text-amber-600 dark:text-amber-400">
                              {m.coverageBadge}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    <Button
                      asChild
                      className="mt-6 w-full rounded-full bg-amber-500 font-semibold text-slate-950 hover:bg-amber-400"
                    >
                      <Link
                        href={resultCtaLink}
                        className="inline-flex items-center justify-center gap-1.5"
                      >
                        <Award className="h-4 w-4" />
                        <span>{resultCtaLabel}</span>
                        <ArrowUpRight className="h-4 w-4" />
                      </Link>
                    </Button>
                  </>
                ) : belowThreshold.enabled === false ? (
                  <div className="py-8 text-center">
                    <p className="text-xs text-muted-foreground">
                      No award matches this score.
                    </p>
                  </div>
                ) : (
                  <div className="py-8 text-center">
                    <p className="text-base font-bold text-foreground">
                      {belowThreshold.title}
                    </p>
                    {belowMessage && (
                      <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                        {belowMessage}
                      </p>
                    )}
                    {belowThreshold.ctaLabel && (
                      <Button
                        asChild
                        variant="outline"
                        className="mt-5 rounded-full"
                      >
                        <Link href={belowThreshold.ctaLink || "/contact"}>
                          {belowThreshold.ctaLabel}
                        </Link>
                      </Button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
