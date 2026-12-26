"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import AdminRepeaterList from "@/components/admin/AdminRepeaterList";
import { Plus, Trash2, Star } from "lucide-react";
import { defaultScholarshipsPageData } from "@/lib/scholarshipsFallbackData";

const inputCls =
  "w-full rounded-xl border border-border/80 bg-background/90 px-3.5 py-2 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20";

const labelCls = "mb-1.5 block text-xs font-semibold text-foreground";

function Field({ label, children }) {
  return (
    <div>
      <label className={labelCls}>{label}</label>
      {children}
    </div>
  );
}

function moveArrayItem(arr, fromIdx, toIdx) {
  if (toIdx < 0 || toIdx >= arr.length) return arr;
  const next = [...arr];
  const [moved] = next.splice(fromIdx, 1);
  next.splice(toIdx, 0, moved);
  return next;
}

/* ============================================================================
   1. SCHOLARSHIP PROGRAMMES & ELIGIBILITY DRAWER EDITOR
   (Powers both ScholarshipCatalogSection.jsx & ScholarshipCalculatorSection.jsx)
   ============================================================================ */
export function ScholarshipProgramsEditor({
  sectionHeader = {},
  programs = [],
  onChangeHeader,
  onChangePrograms,
}) {
  const updateHeader = (key, val) =>
    onChangeHeader({ ...sectionHeader, [key]: val });

  const updateProg = (idx, key, val) => {
    onChangePrograms(
      programs.map((p, i) => (i === idx ? { ...p, [key]: val } : p)),
    );
  };

  return (
    <div className="space-y-6">
      {/* Catalog Section Header */}
      <div className="grid grid-cols-1 gap-4 rounded-2xl border border-border/80 bg-background/50 p-4 sm:grid-cols-2">
        <Field label="Catalog Eyebrow Badge">
          <input
            className={inputCls}
            placeholder="e.g. Merit, Need & Innovation Grants"
            value={sectionHeader.eyebrow || ""}
            onChange={(e) => updateHeader("eyebrow", e.target.value)}
          />
        </Field>
        <Field label="Catalog Section Title">
          <input
            className={inputCls}
            placeholder="e.g. Available Scholarship Programmes"
            value={sectionHeader.title || ""}
            onChange={(e) => updateHeader("title", e.target.value)}
          />
        </Field>
        <div className="sm:col-span-2">
          <Field label="Catalog Intro Subtitle">
            <textarea
              rows={2}
              className={inputCls}
              value={sectionHeader.subtitle || ""}
              onChange={(e) => updateHeader("subtitle", e.target.value)}
            />
          </Field>
        </div>
      </div>

      {/* Programmes Repeater */}
      <AdminRepeaterList
        title="Scholarship & Financial Aid Programmes"
        subtitle="Distinct categories create filter tabs automatically. Coverage % and Min Score % also power the live Merit Estimator."
        addLabel="Add Scholarship"
        items={programs}
        onAdd={() =>
          onChangePrograms([
            ...programs,
            {
              id: `sch-${Date.now()}`,
              enabled: true,
              featured: false,
              title: "New Merit & Innovation Grant",
              category: "Merit-Based",
              level: "Undergraduate",
              coverageBadge: "50% Tuition Waiver",
              coveragePercent: 50,
              minGpaPercent: 75,
              deadline: "August 30, 2026",
              seatsAvailable: "20 Awards / Intake",
              applyLink: "/contact",
              summary:
                "Awarded to high-achieving applicants demonstrating strong academic potential and leadership.",
              benefits: [
                { icon: "tuition", label: "50% Annual Tuition Fee Waiver" },
                { icon: "mentorship", label: "Dedicated Faculty Mentor" },
              ],
              eligibility: [
                "Minimum 75% aggregate or 3.0 GPA in qualifying examination",
                "Successful admissions interview with the Scholarship Board",
              ],
              documents: [
                "Official Academic Transcripts & Character Certificate",
                "Personal Statement of Purpose (400–600 words)",
              ],
            },
          ])
        }
        onRemove={(idx) =>
          onChangePrograms(programs.filter((_, i) => i !== idx))
        }
        onMove={(from, to) =>
          onChangePrograms(moveArrayItem(programs, from, to))
        }
        getItemTitle={(p, idx) =>
          `#${idx + 1} • ${p.title || "Untitled Scholarship"} ${
            p.featured ? "★ Flagship" : ""
          } ${p.enabled === false ? "[Hidden]" : ""}`
        }
        getItemSubtitle={(p) =>
          `${p.category || "Category"} • ${p.level || "Level"} • ${
            p.coverageBadge || `${p.coveragePercent || 0}%`
          } (Min ${p.minGpaPercent ?? 0}%)`
        }
        renderBody={(prog, idx) => {
          const benefits = Array.isArray(prog.benefits) ? prog.benefits : [];
          const eligibility = Array.isArray(prog.eligibility)
            ? prog.eligibility
            : [];
          const documents = Array.isArray(prog.documents) ? prog.documents : [];

          return (
            <div className="space-y-5">
              {/* Row 1: Title, Category, Level */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                <div className="sm:col-span-2">
                  <Field label="Scholarship Title">
                    <input
                      className={inputCls}
                      value={prog.title || ""}
                      onChange={(e) => updateProg(idx, "title", e.target.value)}
                    />
                  </Field>
                </div>
                <Field label="Category (Filter Tab)">
                  <input
                    className={inputCls}
                    placeholder="e.g. Merit-Based, STEM & Research, Need-Based"
                    value={prog.category || ""}
                    onChange={(e) =>
                      updateProg(idx, "category", e.target.value)
                    }
                  />
                </Field>
                <Field label="Study Level">
                  <select
                    className={inputCls}
                    value={prog.level || "Undergraduate"}
                    onChange={(e) => updateProg(idx, "level", e.target.value)}
                  >
                    <option value="Undergraduate">Undergraduate</option>
                    <option value="Postgraduate">Postgraduate</option>
                    <option value="Undergraduate & Postgraduate">
                      Undergraduate & Postgraduate
                    </option>
                  </select>
                </Field>
              </div>

              {/* Row 2: Coverage Badge, Numeric Coverage %, Min Score %, Deadline */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                <Field label="Coverage Badge Text">
                  <input
                    className={inputCls}
                    placeholder="e.g. 100% Tuition Waiver"
                    value={prog.coverageBadge || ""}
                    onChange={(e) =>
                      updateProg(idx, "coverageBadge", e.target.value)
                    }
                  />
                </Field>
                <Field label="Estimator Waiver (%)">
                  <input
                    type="number"
                    min={0}
                    max={100}
                    className={inputCls}
                    value={prog.coveragePercent ?? 0}
                    onChange={(e) =>
                      updateProg(
                        idx,
                        "coveragePercent",
                        Math.max(
                          0,
                          Math.min(100, parseInt(e.target.value, 10) || 0),
                        ),
                      )
                    }
                  />
                </Field>
                <Field label="Estimator Min Score (%)">
                  <input
                    type="number"
                    min={0}
                    max={100}
                    className={inputCls}
                    value={prog.minGpaPercent ?? 0}
                    onChange={(e) =>
                      updateProg(
                        idx,
                        "minGpaPercent",
                        Math.max(
                          0,
                          Math.min(100, parseInt(e.target.value, 10) || 0),
                        ),
                      )
                    }
                  />
                </Field>
                <Field label="Application Deadline">
                  <input
                    className={inputCls}
                    placeholder="e.g. August 15, 2026"
                    value={prog.deadline || ""}
                    onChange={(e) =>
                      updateProg(idx, "deadline", e.target.value)
                    }
                  />
                </Field>
              </div>

              {/* Row 3: Seats, Apply Link, Toggles */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                <Field label="Seats / Quota Pill">
                  <input
                    className={inputCls}
                    placeholder="e.g. 15 Full Seats"
                    value={prog.seatsAvailable || ""}
                    onChange={(e) =>
                      updateProg(idx, "seatsAvailable", e.target.value)
                    }
                  />
                </Field>
                <Field label="Apply Button Link">
                  <input
                    className={inputCls}
                    placeholder="/contact"
                    value={prog.applyLink || ""}
                    onChange={(e) =>
                      updateProg(idx, "applyLink", e.target.value)
                    }
                  />
                </Field>
                <div className="flex flex-wrap items-end gap-4 pb-2 sm:col-span-2">
                  <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-foreground">
                    <input
                      type="checkbox"
                      checked={prog.enabled !== false}
                      onChange={(e) =>
                        updateProg(idx, "enabled", e.target.checked)
                      }
                      className="h-4 w-4 rounded accent-amber-500"
                    />
                    <span>Visible on Site</span>
                  </label>

                  <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-foreground">
                    <input
                      type="checkbox"
                      checked={Boolean(prog.featured)}
                      onChange={(e) =>
                        updateProg(idx, "featured", e.target.checked)
                      }
                      className="h-4 w-4 rounded accent-amber-500"
                    />
                    <Star
                      className={`h-3.5 w-3.5 ${
                        prog.featured
                          ? "fill-amber-500 text-amber-500"
                          : "text-muted-foreground"
                      }`}
                    />
                    <span>Flagship Highlight</span>
                  </label>
                </div>
              </div>

              {/* Summary */}
              <Field label="Programme Summary">
                <textarea
                  rows={2}
                  className={inputCls}
                  value={prog.summary || ""}
                  onChange={(e) => updateProg(idx, "summary", e.target.value)}
                />
              </Field>

              {/* Key Benefits Repeater */}
              <div className="space-y-2.5 rounded-xl border border-border/70 bg-background/50 p-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold tracking-wider text-amber-500 uppercase">
                    Card Benefit Badges ({benefits.length})
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      updateProg(idx, "benefits", [
                        ...benefits,
                        { icon: "tuition", label: "New Benefit Perk" },
                      ])
                    }
                  >
                    <Plus className="mr-1 h-3.5 w-3.5" /> Add Benefit
                  </Button>
                </div>

                {benefits.map((b, bIdx) => (
                  <div key={bIdx} className="flex items-center gap-2">
                    <select
                      className={`${inputCls} max-w-[165px]`}
                      value={b.icon || "tuition"}
                      onChange={(e) =>
                        updateProg(
                          idx,
                          "benefits",
                          benefits.map((item, i) =>
                            i === bIdx
                              ? { ...item, icon: e.target.value }
                              : item,
                          ),
                        )
                      }
                    >
                      <option value="tuition">Award / Tuition</option>
                      <option value="lab">Lab / Innovation</option>
                      <option value="research">Research Grant</option>
                      <option value="mentorship">Mentorship</option>
                      <option value="certificate">Graduation / Honors</option>
                      <option value="global">Global Exchange</option>
                      <option value="accommodation">Hostel / Stipend</option>
                    </select>
                    <input
                      className={inputCls}
                      value={b.label || ""}
                      onChange={(e) =>
                        updateProg(
                          idx,
                          "benefits",
                          benefits.map((item, i) =>
                            i === bIdx
                              ? { ...item, label: e.target.value }
                              : item,
                          ),
                        )
                      }
                    />
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      onClick={() =>
                        updateProg(
                          idx,
                          "benefits",
                          benefits.filter((_, i) => i !== bIdx),
                        )
                      }
                      className="h-9 w-9 shrink-0 text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>

              {/* Eligibility & Documents (Slide-Over Drawer) */}
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {/* Eligibility Criteria */}
                <div className="space-y-2.5 rounded-xl border border-border/70 bg-background/50 p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold tracking-wider text-amber-500 uppercase">
                      Eligibility Criteria ({eligibility.length})
                    </span>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        updateProg(idx, "eligibility", [
                          ...eligibility,
                          "New eligibility requirement",
                        ])
                      }
                    >
                      <Plus className="mr-1 h-3.5 w-3.5" /> Add Rule
                    </Button>
                  </div>

                  {eligibility.map((rule, eIdx) => (
                    <div key={eIdx} className="flex items-center gap-2">
                      <input
                        className={inputCls}
                        value={rule || ""}
                        onChange={(e) =>
                          updateProg(
                            idx,
                            "eligibility",
                            eligibility.map((item, i) =>
                              i === eIdx ? e.target.value : item,
                            ),
                          )
                        }
                      />
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        onClick={() =>
                          updateProg(
                            idx,
                            "eligibility",
                            eligibility.filter((_, i) => i !== eIdx),
                          )
                        }
                        className="h-9 w-9 shrink-0 text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>

                {/* Required Documents */}
                <div className="space-y-2.5 rounded-xl border border-border/70 bg-background/50 p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold tracking-wider text-amber-500 uppercase">
                      Required Documents ({documents.length})
                    </span>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        updateProg(idx, "documents", [
                          ...documents,
                          "New required document",
                        ])
                      }
                    >
                      <Plus className="mr-1 h-3.5 w-3.5" /> Add Doc
                    </Button>
                  </div>

                  {documents.map((doc, dIdx) => (
                    <div key={dIdx} className="flex items-center gap-2">
                      <input
                        className={inputCls}
                        value={doc || ""}
                        onChange={(e) =>
                          updateProg(
                            idx,
                            "documents",
                            documents.map((item, i) =>
                              i === dIdx ? e.target.value : item,
                            ),
                          )
                        }
                      />
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        onClick={() =>
                          updateProg(
                            idx,
                            "documents",
                            documents.filter((_, i) => i !== dIdx),
                          )
                        }
                        className="h-9 w-9 shrink-0 text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        }}
      />
    </div>
  );
}

/* ============================================================================
   2. HERO & SOLAR MERIT ESTIMATOR EDITOR
   ============================================================================ */
export function ScholarshipsHeroAndCalculatorEditor({
  hero = {},
  calculator = {},
  onChangeHero,
  onChangeCalculator,
}) {
  const stats = Array.isArray(hero.stats) ? hero.stats : [];
  const meritBands = Array.isArray(calculator.meritBands)
    ? calculator.meritBands
    : [];
  const updateHero = (key, val) => onChangeHero({ ...hero, [key]: val });
  const updateCalc = (key, val) =>
    onChangeCalculator({ ...calculator, [key]: val });

  const updateStat = (idx, key, val) => {
    updateHero(
      "stats",
      stats.map((st, i) => (i === idx ? { ...st, [key]: val } : st)),
    );
  };

  const clampPercent = (val, fallback = 0) => {
    const num = parseInt(val, 10);
    if (Number.isNaN(num)) return fallback;
    return Math.max(0, Math.min(100, num));
  };

  const updateBand = (idx, key, val) => {
    updateCalc(
      "meritBands",
      meritBands.map((band, i) =>
        i === idx ? { ...band, [key]: val } : band,
      ),
    );
  };

  const belowThreshold = {
    ...defaultScholarshipsPageData.calculator.belowThreshold,
    ...(calculator.belowThreshold || {}),
  };

  const updateBelow = (key, val) =>
    updateCalc("belowThreshold", { ...belowThreshold, [key]: val });

  return (
    <div className="space-y-8">
      {/* Hero Banner Config */}
      <div className="space-y-4">
        <h3 className="text-sm font-bold tracking-wider text-amber-500 uppercase">
          1. Scholarships Hero Banner
        </h3>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Field label="Eyebrow Pill">
            <input
              className={inputCls}
              value={hero.eyebrow || ""}
              onChange={(e) => updateHero("eyebrow", e.target.value)}
            />
          </Field>
          <Field label="Headline Prefix">
            <input
              className={inputCls}
              value={hero.titlePrefix || ""}
              onChange={(e) => updateHero("titlePrefix", e.target.value)}
            />
          </Field>
          <Field label="Headline Highlight (Gold)">
            <input
              className={inputCls}
              value={hero.titleHighlight || ""}
              onChange={(e) => updateHero("titleHighlight", e.target.value)}
            />
          </Field>
        </div>

        <Field label="Hero Subtitle">
          <textarea
            rows={2}
            className={inputCls}
            value={hero.subtitle || ""}
            onChange={(e) => updateHero("subtitle", e.target.value)}
          />
        </Field>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Field label="Primary Button Label">
            <input
              className={inputCls}
              value={hero.primaryCtaLabel || ""}
              onChange={(e) => updateHero("primaryCtaLabel", e.target.value)}
            />
          </Field>
          <Field label="Secondary Button Label">
            <input
              className={inputCls}
              value={hero.secondaryCtaLabel || ""}
              onChange={(e) => updateHero("secondaryCtaLabel", e.target.value)}
            />
          </Field>
          <Field label="Bottom Scroll Hint">
            <input
              className={inputCls}
              value={hero.scrollHint || ""}
              onChange={(e) => updateHero("scrollHint", e.target.value)}
            />
          </Field>
        </div>

        {/* Hero 3-Column Telemetry Strip */}
        <AdminRepeaterList
          compact
          title="Hero Impact Stats Strip"
          addLabel="Add Stat Card"
          items={stats}
          onAdd={() =>
            updateHero("stats", [
              ...stats,
              {
                id: `st-${Date.now()}`,
                value: "100%",
                label: "Merit Waiver Available",
              },
            ])
          }
          onRemove={(idx) =>
            updateHero(
              "stats",
              stats.filter((_, i) => i !== idx),
            )
          }
          onMove={(from, to) =>
            updateHero("stats", moveArrayItem(stats, from, to))
          }
          getItemTitle={(st, idx) =>
            `#${idx + 1} • ${st.value || "Stat"} — ${st.label || ""}`
          }
          renderBody={(st, idx) => (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label="Stat Value">
                <input
                  className={inputCls}
                  placeholder="e.g. NPR 4.5 Cr+"
                  value={st.value || ""}
                  onChange={(e) => updateStat(idx, "value", e.target.value)}
                />
              </Field>
              <Field label="Stat Label">
                <input
                  className={inputCls}
                  placeholder="e.g. Annual Scholarship Pool"
                  value={st.label || ""}
                  onChange={(e) => updateStat(idx, "label", e.target.value)}
                />
              </Field>
            </div>
          )}
        />
      </div>

      {/* Interactive Merit & Aid Estimator Config */}
      <div className="space-y-4 border-t border-border/70 pt-6">
        <h3 className="text-sm font-bold tracking-wider text-amber-500 uppercase">
          2. Solar Merit & Aid Estimator Settings
        </h3>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Field label="Estimator Eyebrow">
            <input
              className={inputCls}
              value={calculator.eyebrow || ""}
              onChange={(e) => updateCalc("eyebrow", e.target.value)}
            />
          </Field>
          <Field label="Estimator Heading">
            <input
              className={inputCls}
              value={calculator.title || ""}
              onChange={(e) => updateCalc("title", e.target.value)}
            />
          </Field>
          <Field label="Base Annual Tuition (NPR)">
            <input
              type="number"
              min={0}
              step={1000}
              className={inputCls}
              value={calculator.baseAnnualTuitionNpr ?? 320000}
              onChange={(e) =>
                updateCalc(
                  "baseAnnualTuitionNpr",
                  parseInt(e.target.value, 10) || 0,
                )
              }
            />
          </Field>
        </div>

        <Field label="Estimator Subtitle">
          <textarea
            rows={2}
            className={inputCls}
            value={calculator.subtitle || ""}
            onChange={(e) => updateCalc("subtitle", e.target.value)}
          />
        </Field>
      </div>

      {/* Qualifying Academic Score Slider Range & Merit Bands */}
      <div className="space-y-4 border-t border-border/70 pt-6">
        <h3 className="text-sm font-bold tracking-wider text-amber-500 uppercase">
          3. Qualifying Academic Score & Merit Ranges
        </h3>

        <p className="text-xs leading-relaxed text-muted-foreground">
          Set the minimum and maximum score of the estimator slider. Then add
          score ranges with the merit waiver each range earns. These ranges
          override the programme waiver percentage when at least one range is
          set.
        </p>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Slider Minimum Score (%)">
            <input
              type="number"
              min={0}
              max={99}
              className={inputCls}
              value={calculator.minScore ?? 50}
              onChange={(e) =>
                updateCalc(
                  "minScore",
                  Math.min(99, clampPercent(e.target.value, 50)),
                )
              }
            />
          </Field>
          <Field label="Slider Maximum Score (%)">
            <input
              type="number"
              min={1}
              max={100}
              className={inputCls}
              value={calculator.maxScore ?? 100}
              onChange={(e) =>
                updateCalc(
                  "maxScore",
                  Math.max(1, clampPercent(e.target.value, 100)),
                )
              }
            />
          </Field>
        </div>

        <AdminRepeaterList
          compact
          title="Merit Ranges by Score"
          subtitle="Example: 85% to 100% earns a 100% tuition waiver. A score can match one range; the highest waiver wins."
          addLabel="Add Merit Range"
          items={meritBands}
          onAdd={() =>
            updateCalc("meritBands", [
              ...meritBands,
              {
                id: `band-${Date.now()}`,
                minScore: 85,
                maxScore: 100,
                waiverPercent: 100,
                label: "Merit Waiver",
                resultMessage: "",
              },
            ])
          }
          onRemove={(idx) =>
            updateCalc(
              "meritBands",
              meritBands.filter((_, i) => i !== idx),
            )
          }
          onMove={(from, to) =>
            updateCalc("meritBands", moveArrayItem(meritBands, from, to))
          }
          getItemTitle={(band, idx) =>
            `#${idx + 1} • ${band.minScore ?? 0}%–${band.maxScore ?? 100}% → ${band.waiverPercent ?? 0}% Waiver`
          }
          getItemSubtitle={(band) => band.label || "Merit award"}
          renderBody={(band, idx) => (
            <div className="space-y-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                <Field label="From Score (%)">
                  <input
                    type="number"
                    min={0}
                    max={100}
                    className={inputCls}
                    value={band.minScore ?? 0}
                    onChange={(e) =>
                      updateBand(
                        idx,
                        "minScore",
                        clampPercent(e.target.value, 0),
                      )
                    }
                  />
                </Field>
                <Field label="To Score (%)">
                  <input
                    type="number"
                    min={0}
                    max={100}
                    className={inputCls}
                    value={band.maxScore ?? 100}
                    onChange={(e) =>
                      updateBand(
                        idx,
                        "maxScore",
                        clampPercent(e.target.value, 100),
                      )
                    }
                  />
                </Field>
                <Field label="Merit Waiver (%)">
                  <input
                    type="number"
                    min={0}
                    max={100}
                    className={inputCls}
                    value={band.waiverPercent ?? 0}
                    onChange={(e) =>
                      updateBand(
                        idx,
                        "waiverPercent",
                        clampPercent(e.target.value, 0),
                      )
                    }
                  />
                </Field>
                <Field label="Merit Label / Badge">
                  <input
                    className={inputCls}
                    placeholder="e.g. Academic Excellence Merit Scholarship"
                    value={band.label || ""}
                    onChange={(e) =>
                      updateBand(idx, "label", e.target.value)
                    }
                  />
                </Field>
              </div>
              <Field label="Result Card Match Text (optional)">
                <input
                  className={inputCls}
                  placeholder="e.g. Top Match: Academic Excellence Merit Scholarship"
                  value={band.resultMessage || ""}
                  onChange={(e) =>
                    updateBand(idx, "resultMessage", e.target.value)
                  }
                />
              </Field>
            </div>
          )}
        />
      </div>

      {/* Result Card & Below-Threshold Card */}
      <div className="space-y-4 border-t border-border/70 pt-6">
        <h3 className="text-sm font-bold tracking-wider text-amber-500 uppercase">
          4. Result Card & Below-Threshold Card Texts
        </h3>

        <p className="text-xs leading-relaxed text-muted-foreground">
          These texts appear on the right-side result card. The result card
          shows when the score matches a merit range (or a programme). When no
          range or programme matches, the below-threshold card shows.
        </p>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Benefit Label">
            <input
              className={inputCls}
              value={calculator.benefitLabel || ""}
              onChange={(e) => updateCalc("benefitLabel", e.target.value)}
            />
          </Field>
          <Field label="Match Text Prefix">
            <input
              className={inputCls}
              placeholder="e.g. Top Match"
              value={calculator.matchLabelPrefix || ""}
              onChange={(e) =>
                updateCalc("matchLabelPrefix", e.target.value)
              }
            />
          </Field>
          <div className="sm:col-span-2">
            <Field label="Eligible Awards List Heading">
              <input
                className={inputCls}
                value={calculator.eligibleAwardsLabel || ""}
                onChange={(e) =>
                  updateCalc("eligibleAwardsLabel", e.target.value)
                }
              />
            </Field>
          </div>
          <Field label="Result Card Button Label">
            <input
              className={inputCls}
              value={calculator.resultCtaLabel || ""}
              onChange={(e) =>
                updateCalc("resultCtaLabel", e.target.value)
              }
            />
          </Field>
          <Field label="Result Card Button Link">
            <input
              className={inputCls}
              placeholder="/contact"
              value={calculator.resultCtaLink || ""}
              onChange={(e) => updateCalc("resultCtaLink", e.target.value)}
            />
          </Field>
        </div>

        <div className="space-y-4 rounded-2xl border border-border/80 bg-background/50 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold tracking-wider text-amber-500 uppercase">
              Below-Threshold Card (No Match)
            </span>
            <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-foreground">
              <input
                type="checkbox"
                checked={belowThreshold.enabled !== false}
                onChange={(e) =>
                  updateBelow("enabled", e.target.checked)
                }
                className="h-4 w-4 rounded accent-amber-500"
              />
              <span>Show This Card</span>
            </label>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Field label="Card Title">
                <input
                  className={inputCls}
                  value={belowThreshold.title || ""}
                  onChange={(e) => updateBelow("title", e.target.value)}
                />
              </Field>
            </div>
            <div className="sm:col-span-2">
              <Field label="Card Message">
                <textarea
                  rows={2}
                  className={inputCls}
                  placeholder="Use {minScore} and {maxScore} to insert slider values."
                  value={belowThreshold.message || ""}
                  onChange={(e) => updateBelow("message", e.target.value)}
                />
              </Field>
            </div>
            <Field label="Card Button Label">
              <input
                className={inputCls}
                value={belowThreshold.ctaLabel || ""}
                onChange={(e) => updateBelow("ctaLabel", e.target.value)}
              />
            </Field>
            <Field label="Card Button Link">
              <input
                className={inputCls}
                placeholder="/contact"
                value={belowThreshold.ctaLink || ""}
                onChange={(e) => updateBelow("ctaLink", e.target.value)}
              />
            </Field>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   3. APPLICATION ROADMAP & FAQS EDITOR (Matches ScholarshipProcessSection.jsx)
   ============================================================================ */
export function ScholarshipRoadmapAndFaqsEditor({
  processSteps = [],
  faqs = [],
  onChangeSteps,
  onChangeFaqs,
}) {
  const updateStep = (idx, key, val) => {
    onChangeSteps(
      processSteps.map((s, i) => (i === idx ? { ...s, [key]: val } : s)),
    );
  };

  const updateFaq = (idx, key, val) => {
    onChangeFaqs(faqs.map((f, i) => (i === idx ? { ...f, [key]: val } : f)));
  };

  return (
    <div className="space-y-8">
      {/* 4-Step Application Roadmap */}
      <AdminRepeaterList
        title="Application Roadmap Steps"
        subtitle="Displayed in the 4-column 'How to Apply for a Scholarship' grid."
        addLabel="Add Roadmap Step"
        items={processSteps}
        onAdd={() =>
          onChangeSteps([
            ...processSteps,
            {
              step: `0${processSteps.length + 1}`,
              title: "New Application Milestone",
              description:
                "Describe what the applicant completes at this step.",
            },
          ])
        }
        onRemove={(idx) =>
          onChangeSteps(processSteps.filter((_, i) => i !== idx))
        }
        onMove={(from, to) =>
          onChangeSteps(moveArrayItem(processSteps, from, to))
        }
        getItemTitle={(st, idx) =>
          `Step ${st.step || idx + 1} • ${st.title || "Untitled Step"}`
        }
        getItemSubtitle={(st) => st.description}
        renderBody={(st, idx) => (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
            <Field label="Step Number Badge">
              <input
                className={inputCls}
                placeholder="e.g. 01"
                value={st.step || ""}
                onChange={(e) => updateStep(idx, "step", e.target.value)}
              />
            </Field>
            <div className="sm:col-span-3">
              <Field label="Step Title">
                <input
                  className={inputCls}
                  value={st.title || ""}
                  onChange={(e) => updateStep(idx, "title", e.target.value)}
                />
              </Field>
            </div>
            <div className="sm:col-span-4">
              <Field label="Step Description">
                <textarea
                  rows={2}
                  className={inputCls}
                  value={st.description || ""}
                  onChange={(e) =>
                    updateStep(idx, "description", e.target.value)
                  }
                />
              </Field>
            </div>
          </div>
        )}
      />

      {/* FAQs Accordion */}
      <div className="border-t border-border/70 pt-6">
        <AdminRepeaterList
          title="Financial Aid & Renewal FAQs"
          subtitle="Interactive accordion items at the bottom of /scholarships."
          addLabel="Add FAQ"
          items={faqs}
          onAdd={() =>
            onChangeFaqs([
              ...faqs,
              {
                id: `faq-${Date.now()}`,
                question: "New Scholarship Policy Question?",
                answer:
                  "Provide a clear, transparent answer regarding eligibility, renewal GPA, or disbursement.",
              },
            ])
          }
          onRemove={(idx) => onChangeFaqs(faqs.filter((_, i) => i !== idx))}
          onMove={(from, to) => onChangeFaqs(moveArrayItem(faqs, from, to))}
          getItemTitle={(f, idx) =>
            `Q${idx + 1} • ${f.question || "Untitled Question"}`
          }
          getItemSubtitle={(f) => f.answer}
          renderBody={(faq, idx) => (
            <div className="space-y-3">
              <Field label="Question">
                <input
                  className={inputCls}
                  value={faq.question || ""}
                  onChange={(e) => updateFaq(idx, "question", e.target.value)}
                />
              </Field>
              <Field label="Answer">
                <textarea
                  rows={3}
                  className={inputCls}
                  value={faq.answer || ""}
                  onChange={(e) => updateFaq(idx, "answer", e.target.value)}
                />
              </Field>
            </div>
          )}
        />
      </div>
    </div>
  );
}
