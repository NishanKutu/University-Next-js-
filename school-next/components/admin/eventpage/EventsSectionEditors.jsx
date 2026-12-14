"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import ImageUploadDropzone from "@/components/admin/ImageUploadDropzone";
import AdminRepeaterList from "@/components/admin/AdminRepeaterList";
import { Plus, Trash2, Star } from "lucide-react";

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

function slugifyTitle(text = "") {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/* ============================================================================
   1. EVENTS HERO & SOLAR OBSERVATORY EDITOR (Matches EventsHeroSection.jsx)
   ============================================================================ */
export function EventsHeroEditor({ data = {}, onChange }) {
  const update = (key, val) => onChange({ ...data, [key]: val });

  const updateStat = (key, val) =>
    onChange({
      ...data,
      featuredStat: { ...(data.featuredStat || {}), [key]: val },
    });

  const updateObservatory = (key, val) =>
    onChange({
      ...data,
      observatory: { ...(data.observatory || {}), [key]: val },
    });

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Top Eyebrow Badge">
          <input
            className={inputCls}
            placeholder="e.g. Campus Chronicles & Dispatch"
            value={data.eyebrow || ""}
            onChange={(e) => update("eyebrow", e.target.value)}
          />
        </Field>
        <Field label="Bottom Scroll Hint Label">
          <input
            className={inputCls}
            placeholder="e.g. Scroll to Explore the News Tornado"
            value={data.scrollHint || ""}
            onChange={(e) => update("scrollHint", e.target.value)}
          />
        </Field>
        <Field label="Title Highlight (Gold Gradient Word)">
          <input
            className={inputCls}
            placeholder="e.g. Find"
            value={data.titleHighlight || ""}
            onChange={(e) => update("titleHighlight", e.target.value)}
          />
        </Field>
        <Field label="Title Main Text">
          <input
            className={inputCls}
            placeholder="e.g. news & events happening in our campus."
            value={data.titleMain || ""}
            onChange={(e) => update("titleMain", e.target.value)}
          />
        </Field>
      </div>

      <Field label="Hero Subtitle">
        <textarea
          rows={3}
          className={inputCls}
          value={data.subtitle || ""}
          onChange={(e) => update("subtitle", e.target.value)}
        />
      </Field>

      {/* Primary & Secondary Hero CTAs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Field label="Primary Scroll CTA Label">
          <input
            className={inputCls}
            placeholder="e.g. Explore News Vortex"
            value={data.primaryCtaLabel || ""}
            onChange={(e) => update("primaryCtaLabel", e.target.value)}
          />
        </Field>
        <Field label="Secondary CTA Label">
          <input
            className={inputCls}
            placeholder="e.g. Host an Event"
            value={data.secondaryCtaLabel || ""}
            onChange={(e) => update("secondaryCtaLabel", e.target.value)}
          />
        </Field>
        <Field label="Secondary CTA Link">
          <input
            className={inputCls}
            placeholder="e.g. /contact"
            value={data.secondaryCtaLink || ""}
            onChange={(e) => update("secondaryCtaLink", e.target.value)}
          />
        </Field>
      </div>

      {/* Top-Right Featured Stat Pill */}
      <div className="space-y-3 rounded-2xl border border-border/80 bg-background/50 p-4">
        <h4 className="text-xs font-bold tracking-wider text-amber-500 uppercase">
          Top-Right Featured Stat Pill
        </h4>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="Stat Number / Value">
            <input
              className={inputCls}
              placeholder="e.g. 40+"
              value={data.featuredStat?.value || ""}
              onChange={(e) => updateStat("value", e.target.value)}
            />
          </Field>
          <Field label="Stat Description Label">
            <input
              className={inputCls}
              placeholder="e.g. Annual Campus Events & Showcases"
              value={data.featuredStat?.label || ""}
              onChange={(e) => updateStat("label", e.target.value)}
            />
          </Field>
        </div>
      </div>

      {/* Celestial Observatory Medallion (Right Column) */}
      <div className="space-y-4 rounded-2xl border border-border/80 bg-background/50 p-4">
        <h4 className="text-xs font-bold tracking-wider text-amber-500 uppercase">
          Right-Column Solar Observatory Medallion
        </h4>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Field label="Observatory Eyebrow">
            <input
              className={inputCls}
              placeholder="e.g. Live Orbit"
              value={data.observatory?.badge || ""}
              onChange={(e) => updateObservatory("badge", e.target.value)}
            />
          </Field>
          <Field label="Season / Term Title">
            <input
              className={inputCls}
              placeholder="e.g. 2026 Campus Dispatch"
              value={data.observatory?.seasonTitle || ""}
              onChange={(e) => updateObservatory("seasonTitle", e.target.value)}
            />
          </Field>
          <Field label="Category Tags Line">
            <input
              className={inputCls}
              placeholder="e.g. Hackathons • Fests • Talks"
              value={data.observatory?.tags || ""}
              onChange={(e) => updateObservatory("tags", e.target.value)}
            />
          </Field>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="Bottom Pill Prefix">
            <input
              className={inputCls}
              placeholder="e.g. Next Highlight"
              value={data.observatory?.nextHighlightLabel || ""}
              onChange={(e) =>
                updateObservatory("nextHighlightLabel", e.target.value)
              }
            />
          </Field>
          <Field label="Bottom Pill Event Title">
            <input
              className={inputCls}
              placeholder="e.g. Winnerverse Phase 1: Love and Thunder"
              value={data.observatory?.nextHighlightTitle || ""}
              onChange={(e) =>
                updateObservatory("nextHighlightTitle", e.target.value)
              }
            />
          </Field>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   2. 3D NEWS TORNADO & CHRONICLE DETAIL EDITOR
   ============================================================================ */
export function EventsListEditor({
  items = [],
  itemsPerPage = 7,
  onChangeItems,
  onChangeItemsPerPage,
}) {
  const updateEvent = (idx, key, val) => {
    onChangeItems(
      items.map((ev, i) => (i === idx ? { ...ev, [key]: val } : ev)),
    );
  };

  const updateEventMulti = (idx, patch) => {
    onChangeItems(items.map((ev, i) => (i === idx ? { ...ev, ...patch } : ev)));
  };

  return (
    <div className="space-y-6">
      {/* Vortex Pagination Config */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-border/80 bg-background/50 p-4 sm:flex-row sm:items-center">
        <div>
          <h4 className="text-xs font-bold tracking-wider text-amber-500 uppercase">
            3D Tornado Vortex Density
          </h4>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            Controls how many event cards orbit in the 3D funnel per page
            (recommended: 7 to 10).
          </p>
        </div>
        <div className="w-full sm:w-44">
          <Field label="Cards Per Vortex Page">
            <input
              type="number"
              min={3}
              max={15}
              className={inputCls}
              value={itemsPerPage}
              onChange={(e) =>
                onChangeItemsPerPage(
                  Math.max(3, Math.min(15, parseInt(e.target.value, 10) || 7)),
                )
              }
            />
          </Field>
        </div>
      </div>

      {/* Events & News Repeater */}
      <AdminRepeaterList
        title="Published Events & News Chronicles"
        subtitle="Distinct categories automatically generate filter pills on /events. Each item also powers its full detail article page."
        addLabel="Add Event / News"
        items={items}
        onAdd={() => {
          const stamp = Date.now();
          onChangeItems([
            ...items,
            {
              id: `ev-${stamp}`,
              title: "New Campus Event or Announcement",
              slug: `/events/campus-event-${stamp.toString().slice(-4)}`,
              category: "Campus Life",
              date: "August 15, 2026",
              time: "10:00 AM – 04:00 PM",
              venue: "Main Campus Courtyard & Auditorium",
              location: "Main Campus Courtyard & Auditorium",
              organizer: "Student Council & House Captains",
              featured: false,
              image:
                "https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=1200&q=80",
              excerpt:
                "Short summary displayed on the 3D Tornado card and related events strip.",
              content:
                "Full event narrative and campus chronicle overview rendered on the article detail page.",
              highlights: [
                "Interactive student showcases and live demonstrations",
                "Open registration for all undergraduate and postgraduate cohorts",
              ],
              schedule: [
                {
                  time: "10:00 AM",
                  title: "Opening Remarks & Registration",
                  detail: "Welcome briefing at Main Auditorium.",
                },
              ],
              gallery: [],
              ctaLabel: "Register / Inquire for Event",
              ctaLink: "/contact",
            },
          ]);
        }}
        onRemove={(idx) => onChangeItems(items.filter((_, i) => i !== idx))}
        onMove={(from, to) => onChangeItems(moveArrayItem(items, from, to))}
        getItemTitle={(ev, idx) =>
          `#${idx + 1} • ${ev.title || "Untitled Event"} ${
            ev.featured ? "★" : ""
          }`
        }
        getItemSubtitle={(ev) =>
          `${ev.category || "Uncategorized"} • ${ev.date || ""} • ${
            ev.venue || ev.location || ""
          }`
        }
        getItemThumb={(ev) => ev.image}
        renderBody={(ev, idx) => {
          const highlights = Array.isArray(ev.highlights) ? ev.highlights : [];
          const schedule = Array.isArray(ev.schedule) ? ev.schedule : [];
          const gallery = Array.isArray(ev.gallery) ? ev.gallery : [];
          const contentText = Array.isArray(ev.content)
            ? ev.content.join("\n\n")
            : ev.content || "";

          return (
            <div className="space-y-5">
              {/* Row 1: Title, Category, Featured Toggle */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                <div className="sm:col-span-2">
                  <Field label="Event / News Title">
                    <input
                      className={inputCls}
                      value={ev.title || ""}
                      onChange={(e) => {
                        const nextTitle = e.target.value;
                        const autoSlug = slugifyTitle(nextTitle);
                        updateEventMulti(idx, {
                          title: nextTitle,
                          slug: autoSlug ? `/events/${autoSlug}` : ev.slug,
                        });
                      }}
                    />
                  </Field>
                </div>

                <Field label="Category (Filter Pill)">
                  <input
                    className={inputCls}
                    placeholder="e.g. Inter-House Fest, Hackathon, Culture"
                    value={ev.category || ""}
                    onChange={(e) =>
                      updateEvent(idx, "category", e.target.value)
                    }
                  />
                </Field>

                <div className="flex items-end pb-2">
                  <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-foreground">
                    <input
                      type="checkbox"
                      checked={Boolean(ev.featured)}
                      onChange={(e) =>
                        updateEvent(idx, "featured", e.target.checked)
                      }
                      className="h-4 w-4 rounded accent-amber-500"
                    />
                    <Star
                      className={`h-3.5 w-3.5 ${
                        ev.featured
                          ? "fill-amber-500 text-amber-500"
                          : "text-muted-foreground"
                      }`}
                    />
                    <span>Featured Gold Card</span>
                  </label>
                </div>
              </div>

              {/* Row 2: Route Slug, Date, Time */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <Field label="Article Route Slug">
                  <input
                    className={inputCls}
                    placeholder="e.g. /events/winnerverse-phase-1"
                    value={ev.slug || ""}
                    onChange={(e) => updateEvent(idx, "slug", e.target.value)}
                  />
                </Field>
                <Field label="Event Date">
                  <input
                    className={inputCls}
                    placeholder="e.g. Jul 02, 2026"
                    value={ev.date || ""}
                    onChange={(e) => updateEvent(idx, "date", e.target.value)}
                  />
                </Field>
                <Field label="Event Time">
                  <input
                    className={inputCls}
                    placeholder="e.g. 10:00 AM – 4:30 PM"
                    value={ev.time || ""}
                    onChange={(e) => updateEvent(idx, "time", e.target.value)}
                  />
                </Field>
              </div>

              {/* Row 3: Venue & Organizer */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Field label="Venue / Campus Location">
                  <input
                    className={inputCls}
                    placeholder="e.g. Main Solar Courtyard & Auditorium"
                    value={ev.venue || ev.location || ""}
                    onChange={(e) =>
                      updateEventMulti(idx, {
                        venue: e.target.value,
                        location: e.target.value,
                      })
                    }
                  />
                </Field>
                <Field label="Organizer / Host Department">
                  <input
                    className={inputCls}
                    placeholder="e.g. Student Council & House Captains"
                    value={ev.organizer || ""}
                    onChange={(e) =>
                      updateEvent(idx, "organizer", e.target.value)
                    }
                  />
                </Field>
              </div>

              {/* Cover Photo */}
              <ImageUploadDropzone
                label="Event Cover Photo (3D Vortex Card & Article Banner)"
                folder="university_cms/events"
                value={ev.image || ""}
                onChange={(url) => updateEvent(idx, "image", url)}
              />

              {/* Excerpt & Full Article */}
              <Field label="Short Excerpt (Shown on 3D Tornado Cards)">
                <textarea
                  rows={2}
                  className={inputCls}
                  value={ev.excerpt || ""}
                  onChange={(e) => updateEvent(idx, "excerpt", e.target.value)}
                />
              </Field>

              <Field label="Full Event Overview (Separate paragraphs with a new line)">
                <textarea
                  rows={4}
                  className={inputCls}
                  value={contentText}
                  onChange={(e) => updateEvent(idx, "content", e.target.value)}
                />
              </Field>

              {/* Key Highlights Sub-Repeater */}
              <div className="space-y-2.5 rounded-xl border border-border/70 bg-background/50 p-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold tracking-wider text-amber-500 uppercase">
                    Key Highlights ({highlights.length})
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      updateEvent(idx, "highlights", [
                        ...highlights,
                        "New event highlight point",
                      ])
                    }
                  >
                    <Plus className="mr-1 h-3.5 w-3.5" /> Add Highlight
                  </Button>
                </div>

                {highlights.map((pt, hIdx) => (
                  <div key={hIdx} className="flex items-center gap-2">
                    <input
                      className={inputCls}
                      value={pt || ""}
                      onChange={(e) =>
                        updateEvent(
                          idx,
                          "highlights",
                          highlights.map((item, i) =>
                            i === hIdx ? e.target.value : item,
                          ),
                        )
                      }
                    />
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      onClick={() =>
                        updateEvent(
                          idx,
                          "highlights",
                          highlights.filter((_, i) => i !== hIdx),
                        )
                      }
                      className="h-9 w-9 shrink-0 text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>

              {/* Programme Schedule Timeline Sub-Repeater */}
              <div className="space-y-3 rounded-xl border border-border/70 bg-background/50 p-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold tracking-wider text-amber-500 uppercase">
                    Programme Schedule Timeline ({schedule.length})
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      updateEvent(idx, "schedule", [
                        ...schedule,
                        {
                          time: "12:00 PM",
                          title: "Keynote & Live Showcase",
                          detail: "Main Auditorium Stage",
                        },
                      ])
                    }
                  >
                    <Plus className="mr-1 h-3.5 w-3.5" /> Add Time Slot
                  </Button>
                </div>

                {schedule.map((slot, sIdx) => (
                  <div
                    key={sIdx}
                    className="grid grid-cols-1 gap-2 rounded-xl border border-border/60 bg-card/70 p-3 sm:grid-cols-12"
                  >
                    <div className="sm:col-span-3">
                      <input
                        className={inputCls}
                        placeholder="10:00 AM"
                        value={slot.time || ""}
                        onChange={(e) =>
                          updateEvent(
                            idx,
                            "schedule",
                            schedule.map((item, i) =>
                              i === sIdx
                                ? { ...item, time: e.target.value }
                                : item,
                            ),
                          )
                        }
                      />
                    </div>
                    <div className="sm:col-span-4">
                      <input
                        className={inputCls}
                        placeholder="Session Title"
                        value={slot.title || ""}
                        onChange={(e) =>
                          updateEvent(
                            idx,
                            "schedule",
                            schedule.map((item, i) =>
                              i === sIdx
                                ? { ...item, title: e.target.value }
                                : item,
                            ),
                          )
                        }
                      />
                    </div>
                    <div className="sm:col-span-4">
                      <input
                        className={inputCls}
                        placeholder="Brief session detail..."
                        value={slot.detail || ""}
                        onChange={(e) =>
                          updateEvent(
                            idx,
                            "schedule",
                            schedule.map((item, i) =>
                              i === sIdx
                                ? { ...item, detail: e.target.value }
                                : item,
                            ),
                          )
                        }
                      />
                    </div>
                    <div className="flex items-center justify-end sm:col-span-1">
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        onClick={() =>
                          updateEvent(
                            idx,
                            "schedule",
                            schedule.filter((_, i) => i !== sIdx),
                          )
                        }
                        className="h-9 w-9 text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Campus Moments Photo Gallery Sub-Repeater */}
              <div className="space-y-3 rounded-xl border border-border/70 bg-background/50 p-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold tracking-wider text-amber-500 uppercase">
                    Campus Moments Gallery ({gallery.length})
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      updateEvent(idx, "gallery", [
                        ...gallery,
                        "https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=900&q=80",
                      ])
                    }
                  >
                    <Plus className="mr-1 h-3.5 w-3.5" /> Add Gallery Photo
                  </Button>
                </div>

                {gallery.map((imgUrl, gIdx) => (
                  <div
                    key={gIdx}
                    className="flex flex-col gap-2 rounded-xl border border-border/60 bg-card/70 p-3 sm:flex-row sm:items-end"
                  >
                    <div className="flex-1">
                      <ImageUploadDropzone
                        label={`Gallery Photo #${gIdx + 1}`}
                        folder="university_cms/events_gallery"
                        value={imgUrl || ""}
                        onChange={(url) =>
                          updateEvent(
                            idx,
                            "gallery",
                            gallery.map((item, i) => (i === gIdx ? url : item)),
                          )
                        }
                      />
                    </div>
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      onClick={() =>
                        updateEvent(
                          idx,
                          "gallery",
                          gallery.filter((_, i) => i !== gIdx),
                        )
                      }
                      className="h-9 w-9 shrink-0 text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>

              {/* Sidebar Registration CTA */}
              <div className="grid grid-cols-1 gap-3 border-t border-border/60 pt-3 sm:grid-cols-2">
                <Field label="Article Sidebar CTA Label">
                  <input
                    className={inputCls}
                    placeholder="e.g. Register / Inquire for Upcoming Events"
                    value={ev.ctaLabel || ""}
                    onChange={(e) =>
                      updateEvent(idx, "ctaLabel", e.target.value)
                    }
                  />
                </Field>
                <Field label="Article Sidebar CTA Link">
                  <input
                    className={inputCls}
                    placeholder="e.g. /contact"
                    value={ev.ctaLink || ""}
                    onChange={(e) =>
                      updateEvent(idx, "ctaLink", e.target.value)
                    }
                  />
                </Field>
              </div>
            </div>
          );
        }}
      />
    </div>
  );
}
