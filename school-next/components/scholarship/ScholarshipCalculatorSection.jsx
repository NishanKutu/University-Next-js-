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
  const [studyLevel, setStudyLevel] = React.useState("Undergraduate");
  const [scorePercent, setScorePercent] = React.useState(82);

  const baseTuition = Number(calculatorConfig?.baseAnnualTuitionNpr) || 320000;

  const gpaEquivalent = ((scorePercent / 100) * 4).toFixed(2);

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
  const maxWaiverPercent = bestMatch
    ? Number(bestMatch.coveragePercent) || 0
    : 0;
  const estimatedAnnualSavings = Math.round(
    (baseTuition * maxWaiverPercent) / 100,
  );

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
                  min={50}
                  max={100}
                  step={1}
                  value={scorePercent}
                  onChange={(e) => setScorePercent(Number(e.target.value))}
                  className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-muted accent-amber-500"
                />

                <div className="mt-1.5 flex justify-between text-[11px] text-muted-foreground">
                  <span>50% (2.0 GPA)</span>
                  <span>75% (3.0 GPA)</span>
                  <span>100% (4.0 GPA)</span>
                </div>
              </div>
            </div>

            {/* Right 6 Cols: Live Result Card */}
            <div className="lg:col-span-6">
              <div className="rounded-2xl border border-border/85 bg-background/90 p-6 shadow-lg backdrop-blur-md sm:p-7">
                {bestMatch ? (
                  <>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-emerald-600 uppercase dark:text-emerald-400">
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>
                          {matchingPrograms.length} Matching{" "}
                          {matchingPrograms.length === 1
                            ? "Programme"
                            : "Programmes"}
                        </span>
                      </span>
                      <span className="rounded-full bg-amber-500/15 px-3 py-1 text-xs font-extrabold text-amber-600 dark:text-amber-300">
                        Up to {maxWaiverPercent}% Waiver
                      </span>
                    </div>

                    <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/[0.07] p-4">
                      <p className="text-xs text-muted-foreground">
                        Estimated Annual Tuition Benefit
                      </p>
                      <p className="mt-1 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                        NPR {estimatedAnnualSavings.toLocaleString()}
                        <span className="text-xs font-normal text-muted-foreground">
                          {" "}
                          / year
                        </span>
                      </p>
                      <p className="mt-1 text-xs font-medium text-amber-600 dark:text-amber-400">
                        Top Match: {bestMatch.title}
                      </p>
                    </div>

                    <div className="mt-4 space-y-2">
                      <p className="text-[11px] font-bold tracking-wider text-muted-foreground uppercase">
                        Eligible Awards at Your Score:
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

                    <Button
                      asChild
                      className="mt-6 w-full rounded-full bg-amber-500 font-semibold text-slate-950 hover:bg-amber-400"
                    >
                      <Link
                        href="/contact"
                        className="inline-flex items-center justify-center gap-1.5"
                      >
                        <Award className="h-4 w-4" />
                        <span>Request Official Assessment</span>
                        <ArrowUpRight className="h-4 w-4" />
                      </Link>
                    </Button>
                  </>
                ) : (
                  <div className="py-8 text-center">
                    <p className="text-base font-bold text-foreground">
                      Need-Based & Co-Curricular Grants Available
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                      While merit tiers start at 60%+, our Financial Aid Board
                      also evaluates household need and sports/arts portfolios.
                    </p>
                    <Button
                      asChild
                      variant="outline"
                      className="mt-5 rounded-full"
                    >
                      <Link href="/contact">Speak With Financial Aid</Link>
                    </Button>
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
