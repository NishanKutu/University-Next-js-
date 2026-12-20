"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import ImageUploadDropzone from "@/components/admin/ImageUploadDropzone";
import AdminRepeaterList from "@/components/admin/AdminRepeaterList";
import { Plus, Trash2 } from "lucide-react";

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
   1. HERO SECTION EDITOR (Matches HeroSection.jsx)
   ============================================================================ */
export function HeroEditor({ data = {}, onChange }) {
  const update = (key, val) => onChange({ ...data, [key]: val });
  const updateNested = (group, key, val) =>
    onChange({
      ...data,
      [group]: { ...(data[group] || {}), [key]: val },
    });

  const galleryImages = Array.isArray(data.galleryImages)
    ? data.galleryImages
    : data.centerImage?.url
      ? [
          {
            id: "hero-img-1",
            url: data.centerImage.url,
            alt: data.centerImage.alt || "Campus Landmark",
            caption: data.centerImage.caption || "",
          },
        ]
      : [];

  const syncGallery = (nextList) => {
    const primary = nextList[0] || {
      url: "",
      alt: "Campus Landmark",
      caption: "",
    };
    onChange({
      ...data,
      galleryImages: nextList,
      centerImage: {
        url: primary.url,
        alt: primary.alt || "Campus Landmark",
        caption: primary.caption || "",
      },
    });
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Top Orbit Pill Badge Text">
          <input
            className={inputCls}
            placeholder="e.g. Admissions Open 2026"
            value={data.badgeText || ""}
            onChange={(e) => update("badgeText", e.target.value)}
          />
        </Field>
      </div>

      {/* Multi-Image Hero Showcase Gallery */}
      <div className="rounded-2xl border border-border/80 bg-background/40 p-4">
        <AdminRepeaterList
          title="Center Hero Showcase Gallery"
          subtitle="Photo #1 is the primary center circular portal. Visitors can click to open the full lightbox gallery."
          addLabel="Add Hero Photo"
          items={galleryImages}
          onAdd={() =>
            syncGallery([
              ...galleryImages,
              {
                id: `hero-img-${Date.now()}`,
                url: "",
                alt: "Campus Showcase Photo",
                caption: "New Campus Highlight",
              },
            ])
          }
          onRemove={
            galleryImages.length > 1
              ? (idx) => syncGallery(galleryImages.filter((_, i) => i !== idx))
              : undefined
          }
          onMove={(from, to) =>
            syncGallery(moveArrayItem(galleryImages, from, to))
          }
          getItemTitle={(img, idx) =>
            idx === 0
              ? `Photo #1 (Primary Cover) • ${img.caption || "Untitled"}`
              : `Photo #${idx + 1} • ${img.caption || "Untitled"}`
          }
          getItemThumb={(img) => img.url}
          renderBody={(img, idx) => (
            <div className="space-y-3">
              <ImageUploadDropzone
                label="Upload or Drop Campus Photo"
                folder="university_cms/hero"
                value={img.url || ""}
                onChange={(url) =>
                  syncGallery(
                    galleryImages.map((item, i) =>
                      i === idx ? { ...item, url } : item,
                    ),
                  )
                }
              />
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Field label="Caption Pill">
                  <input
                    className={inputCls}
                    placeholder="e.g. Main Academic Campus • Est. 1996"
                    value={img.caption || ""}
                    onChange={(e) =>
                      syncGallery(
                        galleryImages.map((item, i) =>
                          i === idx
                            ? { ...item, caption: e.target.value }
                            : item,
                        ),
                      )
                    }
                  />
                </Field>
                <Field label="Alt Text">
                  <input
                    className={inputCls}
                    value={img.alt || ""}
                    onChange={(e) =>
                      syncGallery(
                        galleryImages.map((item, i) =>
                          i === idx ? { ...item, alt: e.target.value } : item,
                        ),
                      )
                    }
                  />
                </Field>
              </div>
            </div>
          )}
        />
      </div>

      {/* Left & Right Content Blocks */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {["leftContent", "rightContent"].map((side) => (
          <div
            key={side}
            className="space-y-3 rounded-2xl border border-border/80 bg-background/50 p-4"
          >
            <h4 className="text-xs font-bold tracking-wider text-amber-500 uppercase">
              {side === "leftContent"
                ? "Left Orbit Block (Primary H1)"
                : "Right Orbit Block"}
            </h4>
            <Field label="Eyebrow Tag">
              <input
                className={inputCls}
                placeholder={
                  side === "leftContent" ? "e.g. Academics" : "e.g. Admissions"
                }
                value={data[side]?.eyebrow || ""}
                onChange={(e) => updateNested(side, "eyebrow", e.target.value)}
              />
            </Field>
            <Field label="Heading">
              <input
                className={inputCls}
                value={data[side]?.heading || ""}
                onChange={(e) => updateNested(side, "heading", e.target.value)}
              />
            </Field>
            <Field label="Description">
              <textarea
                rows={3}
                className={inputCls}
                value={data[side]?.description || ""}
                onChange={(e) =>
                  updateNested(side, "description", e.target.value)
                }
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Button Label">
                <input
                  className={inputCls}
                  value={data[side]?.ctaLabel || ""}
                  onChange={(e) =>
                    updateNested(side, "ctaLabel", e.target.value)
                  }
                />
              </Field>
              <Field label="Button Link">
                <input
                  className={inputCls}
                  value={data[side]?.ctaLink || ""}
                  onChange={(e) =>
                    updateNested(side, "ctaLink", e.target.value)
                  }
                />
              </Field>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ============================================================================
   2. CAMPUS ORBIT SECTION EDITOR (Matches CampusOrbitSection.jsx)
   ============================================================================ */
export function OrbitEditor({ data = {}, onChange }) {
  const posts = data.posts || [];
  const update = (key, val) => onChange({ ...data, [key]: val });

  const updatePost = (idx, key, val) => {
    update(
      "posts",
      posts.map((p, i) => (i === idx ? { ...p, [key]: val } : p)),
    );
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Field label="Eyebrow">
          <input
            className={inputCls}
            value={data.eyebrow || ""}
            onChange={(e) => update("eyebrow", e.target.value)}
          />
        </Field>
        <Field label="Title Prefix">
          <input
            className={inputCls}
            value={data.titlePrefix || ""}
            onChange={(e) => update("titlePrefix", e.target.value)}
          />
        </Field>
        <Field label="Title Highlight (Gold)">
          <input
            className={inputCls}
            value={data.titleHighlight || ""}
            onChange={(e) => update("titleHighlight", e.target.value)}
          />
        </Field>
        <Field label="Title Suffix">
          <input
            className={inputCls}
            value={data.titleSuffix || ""}
            onChange={(e) => update("titleSuffix", e.target.value)}
          />
        </Field>
        <Field label="View All Label">
          <input
            className={inputCls}
            value={data.viewAllLabel || ""}
            onChange={(e) => update("viewAllLabel", e.target.value)}
          />
        </Field>
        <Field label="View All Link">
          <input
            className={inputCls}
            value={data.viewAllLink || ""}
            onChange={(e) => update("viewAllLink", e.target.value)}
          />
        </Field>
      </div>

      <Field label="Section Subtitle">
        <textarea
          rows={2}
          className={inputCls}
          value={data.subtitle || ""}
          onChange={(e) => update("subtitle", e.target.value)}
        />
      </Field>

      <AdminRepeaterList
        title="Orbit Carousel Cards"
        addLabel="Add Orbit Card"
        items={posts}
        onAdd={() =>
          update("posts", [
            ...posts,
            {
              id: `post-${Date.now()}`,
              date: "Dec 15, 2026",
              title: "New Campus Milestone",
              excerpt: "Describe this campus highlight...",
              image:
                "https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=800&q=80",
              slug: "/events",
              orbitTag: "Campus",
            },
          ])
        }
        onRemove={(idx) =>
          update(
            "posts",
            posts.filter((_, i) => i !== idx),
          )
        }
        onMove={(from, to) => update("posts", moveArrayItem(posts, from, to))}
        getItemTitle={(post, idx) =>
          `Card #${idx + 1} • ${post.title || "Untitled"}`
        }
        getItemSubtitle={(post) =>
          `${post.date || ""} • ${post.orbitTag || ""}`
        }
        getItemThumb={(post) => post.image}
        renderBody={(post, idx) => (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Field label="Title">
              <input
                className={inputCls}
                value={post.title || ""}
                onChange={(e) => updatePost(idx, "title", e.target.value)}
              />
            </Field>
            <Field label="Date">
              <input
                className={inputCls}
                value={post.date || ""}
                onChange={(e) => updatePost(idx, "date", e.target.value)}
              />
            </Field>
            <Field label="Orbit Tag">
              <input
                className={inputCls}
                value={post.orbitTag || ""}
                onChange={(e) => updatePost(idx, "orbitTag", e.target.value)}
              />
            </Field>
            <div className="sm:col-span-3">
              <ImageUploadDropzone
                label="Orbit Card Photo"
                folder="university_cms/orbit"
                value={post.image || ""}
                onChange={(url) => updatePost(idx, "image", url)}
              />
            </div>
            <Field label="Link Slug">
              <input
                className={inputCls}
                value={post.slug || ""}
                onChange={(e) => updatePost(idx, "slug", e.target.value)}
              />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Excerpt">
                <input
                  className={inputCls}
                  value={post.excerpt || ""}
                  onChange={(e) => updatePost(idx, "excerpt", e.target.value)}
                />
              </Field>
            </div>
          </div>
        )}
      />
    </div>
  );
}

/* ============================================================================
   3. OUR COURSE SECTION EDITOR (Matches OurCourseSection.jsx)
   ============================================================================ */
export function CourseEditor({ data = {}, onChange }) {
  const levels = data.levels || [];
  const update = (key, val) => onChange({ ...data, [key]: val });

  const updateLevelLabel = (lIdx, label) => {
    update(
      "levels",
      levels.map((lvl, li) => (li === lIdx ? { ...lvl, label } : lvl)),
    );
  };

  const addStream = (lIdx) => {
    update(
      "levels",
      levels.map((lvl, li) =>
        li === lIdx
          ? {
              ...lvl,
              streams: [
                ...(lvl.streams || []),
                {
                  id: `stream-${Date.now()}`,
                  label: "New Stream",
                  courses: [],
                },
              ],
            }
          : lvl,
      ),
    );
  };

  const removeStream = (lIdx, sIdx) => {
    update(
      "levels",
      levels.map((lvl, li) =>
        li === lIdx
          ? {
              ...lvl,
              streams: (lvl.streams || []).filter((_, si) => si !== sIdx),
            }
          : lvl,
      ),
    );
  };

  const updateStreamLabel = (lIdx, sIdx, label) => {
    update(
      "levels",
      levels.map((lvl, li) =>
        li === lIdx
          ? {
              ...lvl,
              streams: (lvl.streams || []).map((st, si) =>
                si === sIdx ? { ...st, label } : st,
              ),
            }
          : lvl,
      ),
    );
  };

  const updateStreamCourses = (lIdx, sIdx, updater) => {
    const nextLevels = levels.map((lvl, li) => {
      if (li !== lIdx) return lvl;
      return {
        ...lvl,
        streams: (lvl.streams || []).map((st, si) => {
          if (si !== sIdx) return st;
          return { ...st, courses: updater(st.courses || []) };
        }),
      };
    });
    update("levels", nextLevels);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Field label="Eyebrow">
          <input
            className={inputCls}
            value={data.eyebrow || ""}
            onChange={(e) => update("eyebrow", e.target.value)}
          />
        </Field>
        <Field label="Section Title">
          <input
            className={inputCls}
            value={data.title || ""}
            onChange={(e) => update("title", e.target.value)}
          />
        </Field>
        <Field label="View All Label">
          <input
            className={inputCls}
            value={data.viewAllLabel || ""}
            onChange={(e) => update("viewAllLabel", e.target.value)}
          />
        </Field>
        <Field label="View All Link">
          <input
            className={inputCls}
            value={data.viewAllLink || ""}
            onChange={(e) => update("viewAllLink", e.target.value)}
          />
        </Field>
      </div>

      <Field label="Section Subtitle">
        <textarea
          rows={2}
          className={inputCls}
          value={data.subtitle || ""}
          onChange={(e) => update("subtitle", e.target.value)}
        />
      </Field>

      {/* Academic Levels & Streams Repeater */}
      <AdminRepeaterList
        title="Academic Levels (e.g. A-Level / +2, Bachelors, Masters)"
        addLabel="Add Academic Level"
        items={levels}
        onAdd={() =>
          update("levels", [
            ...levels,
            {
              id: `lvl-${Date.now()}`,
              label: "New Degree Level",
              streams: [
                {
                  id: `st-${Date.now()}`,
                  label: "General Stream",
                  courses: [],
                },
              ],
            },
          ])
        }
        onRemove={
          levels.length > 1
            ? (lIdx) =>
                update(
                  "levels",
                  levels.filter((_, li) => li !== lIdx),
                )
            : undefined
        }
        onMove={(from, to) => update("levels", moveArrayItem(levels, from, to))}
        getItemTitle={(lvl, idx) =>
          `Level #${idx + 1} • ${lvl.label || "Untitled Level"}`
        }
        getItemSubtitle={(lvl) => `${(lvl.streams || []).length} Stream(s)`}
        renderBody={(lvl, lIdx) => (
          <div className="space-y-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex-1">
                <Field label="Level Tab Label">
                  <input
                    className={inputCls}
                    value={lvl.label || ""}
                    onChange={(e) => updateLevelLabel(lIdx, e.target.value)}
                  />
                </Field>
              </div>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => addStream(lIdx)}
                className="border-amber-500/40 hover:bg-amber-500/10"
              >
                <Plus className="mr-1.5 h-3.5 w-3.5 text-amber-500" />
                <span>Add Stream Tab</span>
              </Button>
            </div>

            {(lvl.streams || []).map((st, sIdx) => (
              <div
                key={st.id || sIdx}
                className="space-y-4 rounded-xl border border-border/70 bg-card/60 p-4"
              >
                <div className="flex items-end gap-3 border-b border-border/60 pb-3">
                  <div className="flex-1">
                    <Field label={`Stream #${sIdx + 1} Sub-Tab Label`}>
                      <input
                        className={inputCls}
                        value={st.label || ""}
                        onChange={(e) =>
                          updateStreamLabel(lIdx, sIdx, e.target.value)
                        }
                      />
                    </Field>
                  </div>
                  {(lvl.streams || []).length > 1 && (
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      onClick={() => removeStream(lIdx, sIdx)}
                      title="Remove Stream"
                      className="h-9 w-9 text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>

                <AdminRepeaterList
                  compact
                  title={`Courses in ${st.label || "Stream"}`}
                  addLabel="Add Course Card"
                  items={st.courses || []}
                  onAdd={() =>
                    updateStreamCourses(lIdx, sIdx, (curr) => [
                      ...curr,
                      {
                        id: `crs-${Date.now()}`,
                        prefix: "Bachelor in",
                        title: "New Programme",
                        subtitle: "BSc (Hons) New Programme",
                        accentColor: "sky",
                        slug: "/courses?course=new-programme",
                      },
                    ])
                  }
                  onRemove={(cIdx) =>
                    updateStreamCourses(lIdx, sIdx, (curr) =>
                      curr.filter((_, ci) => ci !== cIdx),
                    )
                  }
                  onMove={(from, to) =>
                    updateStreamCourses(lIdx, sIdx, (curr) =>
                      moveArrayItem(curr, from, to),
                    )
                  }
                  getItemTitle={(c, idx) =>
                    `#${idx + 1} • ${c.prefix || ""} ${c.title || "New Programme"}`
                  }
                  getItemSubtitle={(c) => c.subtitle}
                  renderBody={(course, cIdx) => (
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-5">
                      <Field label="Prefix">
                        <input
                          className={inputCls}
                          value={course.prefix || ""}
                          onChange={(e) =>
                            updateStreamCourses(lIdx, sIdx, (curr) =>
                              curr.map((c, ci) =>
                                ci === cIdx
                                  ? { ...c, prefix: e.target.value }
                                  : c,
                              ),
                            )
                          }
                        />
                      </Field>
                      <Field label="Course Title">
                        <input
                          className={inputCls}
                          value={course.title || ""}
                          onChange={(e) =>
                            updateStreamCourses(lIdx, sIdx, (curr) =>
                              curr.map((c, ci) =>
                                ci === cIdx
                                  ? { ...c, title: e.target.value }
                                  : c,
                              ),
                            )
                          }
                        />
                      </Field>
                      <Field label="Subtitle">
                        <input
                          className={inputCls}
                          value={course.subtitle || ""}
                          onChange={(e) =>
                            updateStreamCourses(lIdx, sIdx, (curr) =>
                              curr.map((c, ci) =>
                                ci === cIdx
                                  ? { ...c, subtitle: e.target.value }
                                  : c,
                              ),
                            )
                          }
                        />
                      </Field>
                      <Field label="Card Accent">
                        <select
                          className={inputCls}
                          value={course.accentColor || "sky"}
                          onChange={(e) =>
                            updateStreamCourses(lIdx, sIdx, (curr) =>
                              curr.map((c, ci) =>
                                ci === cIdx
                                  ? { ...c, accentColor: e.target.value }
                                  : c,
                              ),
                            )
                          }
                        >
                          <option value="rose">Rose</option>
                          <option value="amber">Amber</option>
                          <option value="emerald">Emerald</option>
                          <option value="sky">Sky</option>
                        </select>
                      </Field>
                      <Field label="Destination Route">
                        <input
                          className={inputCls}
                          placeholder="/courses?course=bsc-hons-computing"
                          value={course.slug || ""}
                          onChange={(e) =>
                            updateStreamCourses(lIdx, sIdx, (curr) =>
                              curr.map((c, ci) =>
                                ci === cIdx
                                  ? { ...c, slug: e.target.value }
                                  : c,
                              ),
                            )
                          }
                        />
                      </Field>
                    </div>
                  )}
                />
              </div>
            ))}
          </div>
        )}
      />
    </div>
  );
}

/* ============================================================================
   4. JOIN US SECTION EDITOR (Matches JoinUsSection.jsx)
   ============================================================================ */
export function JoinUsEditor({ data = {}, onChange }) {
  const update = (key, val) => onChange({ ...data, [key]: val });

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Top Eyebrow Pill">
          <input
            className={inputCls}
            placeholder="e.g. Admissions Open 2026"
            value={data.eyebrow || ""}
            onChange={(e) => update("eyebrow", e.target.value)}
          />
        </Field>
        <Field label="Genie Headline">
          <input
            className={inputCls}
            value={data.heading || ""}
            onChange={(e) => update("heading", e.target.value)}
          />
        </Field>
        <Field label="CTA Button Label">
          <input
            className={inputCls}
            value={data.buttonLabel || ""}
            onChange={(e) => update("buttonLabel", e.target.value)}
          />
        </Field>
        <Field label="CTA Button Link">
          <input
            className={inputCls}
            value={data.buttonLink || ""}
            onChange={(e) => update("buttonLink", e.target.value)}
          />
        </Field>
      </div>
      <Field label="Supporting Subtext">
        <textarea
          rows={2}
          className={inputCls}
          value={data.subtext || ""}
          onChange={(e) => update("subtext", e.target.value)}
        />
      </Field>
    </div>
  );
}

/* ============================================================================
   5. PARTNER SECTION EDITOR (Matches PartnerSection.jsx)
   ============================================================================ */
export function PartnerEditor({ data = {}, onChange }) {
  const partners = data.partners || [];
  const update = (key, val) => onChange({ ...data, [key]: val });

  const updatePartner = (idx, key, val) => {
    update(
      "partners",
      partners.map((p, i) => (i === idx ? { ...p, [key]: val } : p)),
    );
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Eyebrow">
          <input
            className={inputCls}
            value={data.eyebrow || ""}
            onChange={(e) => update("eyebrow", e.target.value)}
          />
        </Field>
        <Field label="Section Title">
          <input
            className={inputCls}
            value={data.title || ""}
            onChange={(e) => update("title", e.target.value)}
          />
        </Field>
      </div>
      <Field label="Description">
        <textarea
          rows={2}
          className={inputCls}
          value={data.description || ""}
          onChange={(e) => update("description", e.target.value)}
        />
      </Field>

      <div className="border-t border-border/70 pt-4">
        <AdminRepeaterList
          title="University Partners"
          subtitle="Adding 2 or more partners automatically activates interactive tab switcher pills on the Home Page."
          addLabel="Add University Partner"
          items={partners}
          onAdd={() =>
            update("partners", [
              ...partners,
              {
                id: `partner-${Date.now()}`,
                tabLabel: "New Partner University",
                name: "New Partner University",
                subLabel: "United Kingdom • Official Academic Partner",
                logoUrl: "",
                secondaryBadge: {
                  title: "UK QAA Accredited",
                  subtitle: "Quality Assurance Agency Reviewed",
                },
                rankings: [
                  {
                    id: `rk-${Date.now()}`,
                    metric: "Top 10",
                    description: "UK University Ranking",
                    source: "National League Table",
                    highlight: true,
                  },
                ],
                footnote: "*Based on latest international academic benchmarks.",
                links: [
                  {
                    id: `lnk-${Date.now()}`,
                    label: "Explore Partnership",
                    url: "/scholarship-programs",
                  },
                ],
                campusImage: {
                  url: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1400&q=80",
                  alt: "Partner University Campus",
                  caption: "International Partner Campus",
                },
              },
            ])
          }
          onRemove={(idx) =>
            update(
              "partners",
              partners.filter((_, i) => i !== idx),
            )
          }
          onMove={(from, to) =>
            update("partners", moveArrayItem(partners, from, to))
          }
          getItemTitle={(p, idx) =>
            `Partner #${idx + 1} • ${p.name || "Untitled Partner"}`
          }
          getItemSubtitle={(p) => p.subLabel}
          getItemThumb={(p) =>
            p.logoUrl ||
            (typeof p.campusImage === "string"
              ? p.campusImage
              : p.campusImage?.url)
          }
          renderBody={(partner, idx) => {
            const badgeObj =
              typeof partner.secondaryBadge === "object" &&
              partner.secondaryBadge !== null
                ? partner.secondaryBadge
                : { title: partner.secondaryBadge || "", subtitle: "" };

            const campusObj =
              typeof partner.campusImage === "object" &&
              partner.campusImage !== null
                ? partner.campusImage
                : { url: partner.campusImage || "", alt: "", caption: "" };

            return (
              <div className="space-y-5">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <Field label="University Name">
                    <input
                      className={inputCls}
                      value={partner.name || ""}
                      onChange={(e) =>
                        updatePartner(idx, "name", e.target.value)
                      }
                    />
                  </Field>
                  <Field label="Switcher Tab Label">
                    <input
                      className={inputCls}
                      value={partner.tabLabel || ""}
                      onChange={(e) =>
                        updatePartner(idx, "tabLabel", e.target.value)
                      }
                    />
                  </Field>
                  <Field label="Sub-label / Country">
                    <input
                      className={inputCls}
                      value={partner.subLabel || ""}
                      onChange={(e) =>
                        updatePartner(idx, "subLabel", e.target.value)
                      }
                    />
                  </Field>
                  <div className="grid grid-cols-2 gap-2">
                    <Field label="Accreditation Badge Title">
                      <input
                        className={inputCls}
                        placeholder="e.g. UK QAA Accredited"
                        value={badgeObj.title || ""}
                        onChange={(e) =>
                          updatePartner(idx, "secondaryBadge", {
                            ...badgeObj,
                            title: e.target.value,
                          })
                        }
                      />
                    </Field>
                    <Field label="Badge Subtitle">
                      <input
                        className={inputCls}
                        placeholder="e.g. Quality Reviewed"
                        value={badgeObj.subtitle || ""}
                        onChange={(e) =>
                          updatePartner(idx, "secondaryBadge", {
                            ...badgeObj,
                            subtitle: e.target.value,
                          })
                        }
                      />
                    </Field>
                  </div>

                  <ImageUploadDropzone
                    label="University Partner Logo (Optional)"
                    folder="university_cms/partners"
                    value={partner.logoUrl || ""}
                    onChange={(url) => updatePartner(idx, "logoUrl", url)}
                  />

                  <div className="space-y-2">
                    <ImageUploadDropzone
                      label="Panoramic Campus Banner Image"
                      folder="university_cms/partners"
                      value={campusObj.url || ""}
                      onChange={(url) =>
                        updatePartner(idx, "campusImage", {
                          ...campusObj,
                          url,
                        })
                      }
                    />
                    <input
                      className={inputCls}
                      placeholder="Panoramic caption pill..."
                      value={campusObj.caption || ""}
                      onChange={(e) =>
                        updatePartner(idx, "campusImage", {
                          ...campusObj,
                          caption: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <Field label="Ranking Footnote">
                      <input
                        className={inputCls}
                        value={partner.footnote || ""}
                        onChange={(e) =>
                          updatePartner(idx, "footnote", e.target.value)
                        }
                      />
                    </Field>
                  </div>
                </div>

                {/* Nested Rankings */}
                <div className="rounded-xl border border-border/70 bg-card/60 p-4">
                  <AdminRepeaterList
                    compact
                    title="Ranking & Accreditation Matrix Cards"
                    addLabel="Add Ranking Card"
                    items={partner.rankings || []}
                    onAdd={() =>
                      updatePartner(idx, "rankings", [
                        ...(partner.rankings || []),
                        {
                          id: `rk-${Date.now()}`,
                          metric: "95%",
                          description: "Student Satisfaction Score",
                          source: "HESA Survey",
                          highlight: false,
                        },
                      ])
                    }
                    onRemove={(rIdx) =>
                      updatePartner(
                        idx,
                        "rankings",
                        (partner.rankings || []).filter((_, i) => i !== rIdx),
                      )
                    }
                    onMove={(from, to) =>
                      updatePartner(
                        idx,
                        "rankings",
                        moveArrayItem(partner.rankings || [], from, to),
                      )
                    }
                    getItemTitle={(rk, rIdx) =>
                      `#${rIdx + 1} • ${rk.metric || "Metric"} — ${rk.description || ""}`
                    }
                    renderBody={(rk, rIdx) => (
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12 sm:items-end">
                        <div className="sm:col-span-2">
                          <Field label="Metric">
                            <input
                              className={inputCls}
                              value={rk.metric || ""}
                              onChange={(e) =>
                                updatePartner(
                                  idx,
                                  "rankings",
                                  (partner.rankings || []).map((item, i) =>
                                    i === rIdx
                                      ? { ...item, metric: e.target.value }
                                      : item,
                                  ),
                                )
                              }
                            />
                          </Field>
                        </div>
                        <div className="sm:col-span-4">
                          <Field label="Description">
                            <input
                              className={inputCls}
                              value={rk.description || ""}
                              onChange={(e) =>
                                updatePartner(
                                  idx,
                                  "rankings",
                                  (partner.rankings || []).map((item, i) =>
                                    i === rIdx
                                      ? { ...item, description: e.target.value }
                                      : item,
                                  ),
                                )
                              }
                            />
                          </Field>
                        </div>
                        <div className="sm:col-span-3">
                          <Field label="Source Citation">
                            <input
                              className={inputCls}
                              placeholder="e.g. HESA Outcomes"
                              value={rk.source || ""}
                              onChange={(e) =>
                                updatePartner(
                                  idx,
                                  "rankings",
                                  (partner.rankings || []).map((item, i) =>
                                    i === rIdx
                                      ? { ...item, source: e.target.value }
                                      : item,
                                  ),
                                )
                              }
                            />
                          </Field>
                        </div>
                        <div className="pb-2 sm:col-span-3">
                          <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-foreground">
                            <input
                              type="checkbox"
                              checked={Boolean(rk.highlight)}
                              onChange={(e) =>
                                updatePartner(
                                  idx,
                                  "rankings",
                                  (partner.rankings || []).map((item, i) =>
                                    i === rIdx
                                      ? { ...item, highlight: e.target.checked }
                                      : item,
                                  ),
                                )
                              }
                              className="h-4 w-4 rounded accent-amber-500"
                            />
                            <span>Dark Gold Card</span>
                          </label>
                        </div>
                      </div>
                    )}
                  />
                </div>

                {/* Nested Links */}
                <div className="rounded-xl border border-border/70 bg-card/60 p-4">
                  <AdminRepeaterList
                    compact
                    title="Partner Action Links"
                    addLabel="Add Link"
                    items={partner.links || []}
                    onAdd={() =>
                      updatePartner(idx, "links", [
                        ...(partner.links || []),
                        {
                          id: `lnk-${Date.now()}`,
                          label: "View Programmes",
                          url: "/courses",
                        },
                      ])
                    }
                    onRemove={(lIdx) =>
                      updatePartner(
                        idx,
                        "links",
                        (partner.links || []).filter((_, i) => i !== lIdx),
                      )
                    }
                    getItemTitle={(lnk, lIdx) =>
                      `#${lIdx + 1} • ${lnk.label || "Link"} (${lnk.url || "/"})`
                    }
                    renderBody={(lnk, lIdx) => (
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        <Field label="Link Label">
                          <input
                            className={inputCls}
                            value={lnk.label || ""}
                            onChange={(e) =>
                              updatePartner(
                                idx,
                                "links",
                                (partner.links || []).map((item, i) =>
                                  i === lIdx
                                    ? { ...item, label: e.target.value }
                                    : item,
                                ),
                              )
                            }
                          />
                        </Field>
                        <Field label="URL / Route">
                          <input
                            className={inputCls}
                            value={lnk.url || ""}
                            onChange={(e) =>
                              updatePartner(
                                idx,
                                "links",
                                (partner.links || []).map((item, i) =>
                                  i === lIdx
                                    ? { ...item, url: e.target.value }
                                    : item,
                                ),
                              )
                            }
                          />
                        </Field>
                      </div>
                    )}
                  />
                </div>
              </div>
            );
          }}
        />
      </div>
    </div>
  );
}

/* ============================================================================
   6. SCHOLARSHIP SECTION EDITOR (Matches ScholarshipSection.jsx)
   ============================================================================ */
export function ScholarshipEditor({ data = {}, onChange }) {
  const programs = data.programs || [];
  const summaryBullets = data.summaryBullets || [];
  const update = (key, val) => onChange({ ...data, [key]: val });

  const updateProgram = (idx, key, val) => {
    update(
      "programs",
      programs.map((p, i) => (i === idx ? { ...p, [key]: val } : p)),
    );
  };

  const getProgramBadges = (prog) => {
    if (Array.isArray(prog.badges)) return prog.badges;
    const initial = [];
    if (prog.tag)
      initial.push({ id: "bdg-tag", label: prog.tag, tone: "slate" });
    if (prog.badge)
      initial.push({ id: "bdg-legacy", label: prog.badge, tone: "amber" });
    return initial;
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Field label="Eyebrow">
          <input
            className={inputCls}
            value={data.eyebrow || ""}
            onChange={(e) => update("eyebrow", e.target.value)}
          />
        </Field>
        <Field label="Title Bold">
          <input
            className={inputCls}
            value={data.titleBold || ""}
            onChange={(e) => update("titleBold", e.target.value)}
          />
        </Field>
        <Field label="Title Light">
          <input
            className={inputCls}
            value={data.titleLight || ""}
            onChange={(e) => update("titleLight", e.target.value)}
          />
        </Field>
      </div>

      <Field label="Section Subtitle">
        <textarea
          rows={2}
          className={inputCls}
          value={data.subtitle || ""}
          onChange={(e) => update("subtitle", e.target.value)}
        />
      </Field>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="View All Button Label">
          <input
            className={inputCls}
            placeholder="e.g. View All Scholarships"
            value={data.viewAllLabel || ""}
            onChange={(e) => update("viewAllLabel", e.target.value)}
          />
        </Field>
        <Field label="All Scholarships Page Route">
          <input
            className={inputCls}
            placeholder="e.g. /scholarship-programs"
            value={data.viewAllLink || ""}
            onChange={(e) => update("viewAllLink", e.target.value)}
          />
        </Field>
      </div>

      {/* Summary Bullets */}
      <div className="space-y-3 rounded-2xl border border-border/80 bg-background/50 p-4">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold tracking-wider text-amber-500 uppercase">
            Key Summary Highlights ({summaryBullets.length})
          </h4>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() =>
              update("summaryBullets", [
                ...summaryBullets,
                "New merit or financial aid highlight...",
              ])
            }
          >
            <Plus className="mr-1.5 h-3.5 w-3.5" /> Add Bullet
          </Button>
        </div>

        {summaryBullets.map((bullet, bIdx) => {
          const textVal =
            typeof bullet === "string" ? bullet : bullet?.text || "";
          return (
            <div key={bIdx} className="flex items-center gap-2">
              <input
                className={inputCls}
                value={textVal}
                onChange={(e) =>
                  update(
                    "summaryBullets",
                    summaryBullets.map((b, i) =>
                      i === bIdx
                        ? typeof b === "string"
                          ? e.target.value
                          : { ...b, text: e.target.value }
                        : b,
                    ),
                  )
                }
              />
              <Button
                type="button"
                size="icon"
                variant="ghost"
                onClick={() =>
                  update(
                    "summaryBullets",
                    summaryBullets.filter((_, i) => i !== bIdx),
                  )
                }
                className="h-9 w-9 shrink-0 text-destructive hover:bg-destructive/10"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          );
        })}
      </div>

      {/* Scholarship Programs (Top 3 render on Home) */}
      <div className="border-t border-border/70 pt-4">
        <AdminRepeaterList
          title="Homepage Featured Scholarship Cards (Top 3 Shown)"
          addLabel="Add Scholarship Card"
          items={programs}
          onAdd={() =>
            update("programs", [
              ...programs,
              {
                id: `sch-${Date.now()}`,
                featured: false,
                badges: [
                  {
                    id: `bdg-${Date.now()}`,
                    label: "Merit Pathway",
                    tone: "amber",
                  },
                ],
                badgeTop: "INSTITUTIONAL MERIT",
                badgeMain: "SCHOLARSHIP",
                badgeSub: "2026 Academic Cohort",
                logoUrl: "",
                title: "New Scholarship Programme",
                description:
                  "Awarded to high-achieving students demonstrating academic excellence and leadership potential.",
                highlightText: "Up to 50% Tuition Waiver.",
                ctaLabel: "Apply Now",
                ctaLink: "/scholarship-programs",
                benefits: [
                  {
                    id: `ben-${Date.now()}`,
                    icon: "tuition",
                    label: "Tuition Fees",
                  },
                ],
              },
            ])
          }
          onRemove={(idx) =>
            update(
              "programs",
              programs.filter((_, i) => i !== idx),
            )
          }
          onMove={(from, to) =>
            update("programs", moveArrayItem(programs, from, to))
          }
          getItemTitle={(prog, idx) =>
            `Card #${idx + 1} • ${prog.title || "Untitled Scholarship"}`
          }
          getItemSubtitle={(prog) => {
            const bdgList = getProgramBadges(prog);
            return [bdgList[0]?.label, prog.highlightText]
              .filter(Boolean)
              .join(" • ");
          }}
          renderBody={(prog, idx) => {
            const currentBadges = getProgramBadges(prog);

            return (
              <div className="space-y-4">
                <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-foreground">
                  <input
                    type="checkbox"
                    checked={Boolean(prog.featured)}
                    onChange={(e) =>
                      updateProgram(idx, "featured", e.target.checked)
                    }
                    className="h-4 w-4 rounded accent-amber-500"
                  />
                  <span>
                    Highlight Card with Top Solar Accent Bar (Featured)
                  </span>
                </label>

                {/* Top Badges Repeater */}
                <div className="rounded-xl border border-border/70 bg-card/60 p-4">
                  <AdminRepeaterList
                    compact
                    title="Top Pill Badges"
                    addLabel="Add Badge"
                    items={currentBadges}
                    onAdd={() =>
                      updateProgram(idx, "badges", [
                        ...currentBadges,
                        {
                          id: `bdg-${Date.now()}`,
                          label: "Up to 100% Waiver",
                          tone: "amber",
                        },
                      ])
                    }
                    onRemove={(bdgIdx) =>
                      updateProgram(
                        idx,
                        "badges",
                        currentBadges.filter((_, i) => i !== bdgIdx),
                      )
                    }
                    onMove={(from, to) =>
                      updateProgram(
                        idx,
                        "badges",
                        moveArrayItem(currentBadges, from, to),
                      )
                    }
                    getItemTitle={(bdg, bdgIdx) =>
                      `Badge #${bdgIdx + 1} • ${bdg.label || "Untitled Badge"}`
                    }
                    renderBody={(bdg, bdgIdx) => (
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
                        <div className="sm:col-span-8">
                          <Field label="Badge Text">
                            <input
                              className={inputCls}
                              value={bdg.label || ""}
                              onChange={(e) =>
                                updateProgram(
                                  idx,
                                  "badges",
                                  currentBadges.map((item, i) =>
                                    i === bdgIdx
                                      ? { ...item, label: e.target.value }
                                      : item,
                                  ),
                                )
                              }
                            />
                          </Field>
                        </div>
                        <div className="sm:col-span-4">
                          <Field label="Badge Tone">
                            <select
                              className={inputCls}
                              value={bdg.tone || "amber"}
                              onChange={(e) =>
                                updateProgram(
                                  idx,
                                  "badges",
                                  currentBadges.map((item, i) =>
                                    i === bdgIdx
                                      ? { ...item, tone: e.target.value }
                                      : item,
                                  ),
                                )
                              }
                            >
                              <option value="amber">Solar Gold</option>
                              <option value="emerald">Emerald</option>
                              <option value="sky">Cosmic Blue</option>
                              <option value="slate">Neutral Orbit</option>
                            </select>
                          </Field>
                        </div>
                      </div>
                    )}
                  />
                </div>

                {/* Emblem Lockup Box */}
                <div className="space-y-3 rounded-xl border border-border/70 bg-card/60 p-4">
                  <h5 className="text-xs font-bold tracking-wider text-amber-500 uppercase">
                    Scholarship Emblem Lockup
                  </h5>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <Field label="Emblem Top Eyebrow">
                      <input
                        className={inputCls}
                        value={prog.badgeTop || ""}
                        onChange={(e) =>
                          updateProgram(idx, "badgeTop", e.target.value)
                        }
                      />
                    </Field>
                    <Field label="Emblem Main Text">
                      <input
                        className={inputCls}
                        value={prog.badgeMain || ""}
                        onChange={(e) =>
                          updateProgram(idx, "badgeMain", e.target.value)
                        }
                      />
                    </Field>
                    <Field label="Emblem Sub-caption">
                      <input
                        className={inputCls}
                        value={prog.badgeSub || ""}
                        onChange={(e) =>
                          updateProgram(idx, "badgeSub", e.target.value)
                        }
                      />
                    </Field>
                  </div>
                  <ImageUploadDropzone
                    label="Optional Official Emblem Logo"
                    folder="university_cms/scholarships"
                    value={prog.logoUrl || ""}
                    onChange={(url) => updateProgram(idx, "logoUrl", url)}
                  />
                </div>

                {/* Title, Description, Highlight & CTA */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <Field label="Program Title">
                      <input
                        className={inputCls}
                        value={prog.title || ""}
                        onChange={(e) =>
                          updateProgram(idx, "title", e.target.value)
                        }
                      />
                    </Field>
                  </div>

                  <div className="sm:col-span-2">
                    <Field label="Description">
                      <textarea
                        rows={2}
                        className={inputCls}
                        value={prog.description || prog.subtitle || ""}
                        onChange={(e) =>
                          updateProgram(idx, "description", e.target.value)
                        }
                      />
                    </Field>
                  </div>

                  <Field label="Bold Highlight Callout">
                    <input
                      className={inputCls}
                      value={prog.highlightText || ""}
                      onChange={(e) =>
                        updateProgram(idx, "highlightText", e.target.value)
                      }
                    />
                  </Field>

                  <div className="grid grid-cols-2 gap-3">
                    <Field label="CTA Label">
                      <input
                        className={inputCls}
                        value={prog.ctaLabel || ""}
                        onChange={(e) =>
                          updateProgram(idx, "ctaLabel", e.target.value)
                        }
                      />
                    </Field>
                    <Field label="CTA Link">
                      <input
                        className={inputCls}
                        value={prog.ctaLink || ""}
                        onChange={(e) =>
                          updateProgram(idx, "ctaLink", e.target.value)
                        }
                      />
                    </Field>
                  </div>
                </div>

                {/* Nested Benefits */}
                <div className="rounded-xl border border-border/70 bg-card/60 p-4">
                  <AdminRepeaterList
                    compact
                    title="Included Benefits"
                    addLabel="Add Benefit"
                    items={prog.benefits || []}
                    onAdd={() =>
                      updateProgram(idx, "benefits", [
                        ...(prog.benefits || []),
                        {
                          id: `ben-${Date.now()}`,
                          icon: "merit",
                          label: "Academic Mentorship",
                        },
                      ])
                    }
                    onRemove={(bIdx) =>
                      updateProgram(
                        idx,
                        "benefits",
                        (prog.benefits || []).filter((_, i) => i !== bIdx),
                      )
                    }
                    getItemTitle={(ben, bIdx) =>
                      `#${bIdx + 1} • ${ben.label || "Benefit"}`
                    }
                    renderBody={(ben, bIdx) => (
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
                        <div className="sm:col-span-4">
                          <Field label="Icon Type">
                            <select
                              className={inputCls}
                              value={ben.icon || "merit"}
                              onChange={(e) =>
                                updateProgram(
                                  idx,
                                  "benefits",
                                  (prog.benefits || []).map((item, i) =>
                                    i === bIdx
                                      ? { ...item, icon: e.target.value }
                                      : item,
                                  ),
                                )
                              }
                            >
                              <option value="tuition">Tuition</option>
                              <option value="merit">Merit / Award</option>
                              <option value="visa">Visa / Global</option>
                              <option value="accommodation">
                                Accommodation
                              </option>
                              <option value="living">Living Stipend</option>
                            </select>
                          </Field>
                        </div>
                        <div className="sm:col-span-8">
                          <Field label="Benefit Description">
                            <input
                              className={inputCls}
                              value={ben.label || ""}
                              onChange={(e) =>
                                updateProgram(
                                  idx,
                                  "benefits",
                                  (prog.benefits || []).map((item, i) =>
                                    i === bIdx
                                      ? { ...item, label: e.target.value }
                                      : item,
                                  ),
                                )
                              }
                            />
                          </Field>
                        </div>
                      </div>
                    )}
                  />
                </div>
              </div>
            );
          }}
        />
      </div>
    </div>
  );
}

/* ============================================================================
   7. SCHOLARSHIP STORIES EDITOR (Matches ScholarshipStoriesSection.jsx)
   ============================================================================ */
export function StoriesEditor({ data = {}, onChange }) {
  const stories = data.stories || [];
  const update = (key, val) => onChange({ ...data, [key]: val });

  const updateStory = (idx, key, val) => {
    update(
      "stories",
      stories.map((s, i) => (i === idx ? { ...s, [key]: val } : s)),
    );
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Eyebrow">
          <input
            className={inputCls}
            value={data.eyebrow || ""}
            onChange={(e) => update("eyebrow", e.target.value)}
          />
        </Field>
        <Field label="Section Title">
          <input
            className={inputCls}
            value={data.title || ""}
            onChange={(e) => update("title", e.target.value)}
          />
        </Field>
        <Field label="Explore Stories Button Label">
          <input
            className={inputCls}
            value={data.viewAllLabel || ""}
            onChange={(e) => update("viewAllLabel", e.target.value)}
          />
        </Field>
        <Field label="Stories Page Route Link">
          <input
            className={inputCls}
            value={data.viewAllLink || ""}
            onChange={(e) => update("viewAllLink", e.target.value)}
          />
        </Field>
      </div>

      <Field label="Section Subtitle">
        <textarea
          rows={2}
          className={inputCls}
          value={data.subtitle || ""}
          onChange={(e) => update("subtitle", e.target.value)}
        />
      </Field>

      <AdminRepeaterList
        title="Scholar Portrait Cards (Top 4 Shown on Homepage)"
        addLabel="Add Scholar Story"
        items={stories}
        onAdd={() =>
          update("stories", [
            ...stories,
            {
              id: `st-${Date.now()}`,
              name: "Student Name",
              scholarshipTag: "Merit Scholar",
              program: "BSc (Hons) Computing",
              image:
                "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=800&q=80",
              quote: "Share student impact quote...",
            },
          ])
        }
        onRemove={(idx) =>
          update(
            "stories",
            stories.filter((_, i) => i !== idx),
          )
        }
        onMove={(from, to) =>
          update("stories", moveArrayItem(stories, from, to))
        }
        getItemTitle={(st, idx) =>
          `Scholar #${idx + 1} • ${st.name || "Student Name"}`
        }
        getItemSubtitle={(st) =>
          `${st.scholarshipTag || ""} • ${st.program || ""}`
        }
        getItemThumb={(st) => st.image}
        renderBody={(st, idx) => (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Student Name">
              <input
                className={inputCls}
                value={st.name || ""}
                onChange={(e) => updateStory(idx, "name", e.target.value)}
              />
            </Field>
            <Field label="Scholarship Badge">
              <input
                className={inputCls}
                value={st.scholarshipTag || ""}
                onChange={(e) =>
                  updateStory(idx, "scholarshipTag", e.target.value)
                }
              />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Programme">
                <input
                  className={inputCls}
                  value={st.program || ""}
                  onChange={(e) => updateStory(idx, "program", e.target.value)}
                />
              </Field>
            </div>
            <div className="sm:col-span-2">
              <ImageUploadDropzone
                label="Scholar Portrait Photo"
                folder="university_cms/stories"
                value={st.image || ""}
                onChange={(url) => updateStory(idx, "image", url)}
              />
            </div>
            <div className="sm:col-span-2">
              <Field label="Hover Reveal Quote">
                <textarea
                  rows={3}
                  className={inputCls}
                  value={st.quote || ""}
                  onChange={(e) => updateStory(idx, "quote", e.target.value)}
                />
              </Field>
            </div>
          </div>
        )}
      />
    </div>
  );
}

/* ============================================================================
   8. NEWS & EVENTS CAROUSEL EDITOR (Matches NewsEventsSection.jsx)
   ============================================================================ */
export function NewsEventsEditor({ data = {}, onChange }) {
  const items = data.items || [];
  const update = (key, val) => onChange({ ...data, [key]: val });

  const updateItem = (idx, key, val) => {
    update(
      "items",
      items.map((item, i) => (i === idx ? { ...item, [key]: val } : item)),
    );
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Field label="Eyebrow">
          <input
            className={inputCls}
            value={data.eyebrow || ""}
            onChange={(e) => update("eyebrow", e.target.value)}
          />
        </Field>
        <Field label="Title Prefix">
          <input
            className={inputCls}
            value={data.titlePrefix || ""}
            onChange={(e) => update("titlePrefix", e.target.value)}
          />
        </Field>
        <Field label="Title Highlight">
          <input
            className={inputCls}
            value={data.titleHighlight || ""}
            onChange={(e) => update("titleHighlight", e.target.value)}
          />
        </Field>
        <Field label="View All Button Label">
          <input
            className={inputCls}
            value={data.viewAllLabel || ""}
            onChange={(e) => update("viewAllLabel", e.target.value)}
          />
        </Field>
        <Field label="View All Route">
          <input
            className={inputCls}
            value={data.viewAllLink || ""}
            onChange={(e) => update("viewAllLink", e.target.value)}
          />
        </Field>
      </div>

      <Field label="Section Subtitle">
        <textarea
          rows={2}
          className={inputCls}
          value={data.subtitle || ""}
          onChange={(e) => update("subtitle", e.target.value)}
        />
      </Field>

      <AdminRepeaterList
        title="Orbital Carousel Stories"
        addLabel="Add Story Card"
        items={items}
        onAdd={() =>
          update("items", [
            ...items,
            {
              id: `ne-${Date.now()}`,
              date: "Dec 10, 2026",
              category: "Campus Life",
              title: "New Campus Announcement",
              excerpt: "Short summary for the home page orbital carousel...",
              image:
                "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=800&q=80",
              slug: "/events",
            },
          ])
        }
        onRemove={(idx) =>
          update(
            "items",
            items.filter((_, i) => i !== idx),
          )
        }
        onMove={(from, to) => update("items", moveArrayItem(items, from, to))}
        getItemTitle={(item, idx) =>
          `Story #${idx + 1} • ${item.title || "Untitled"}`
        }
        getItemSubtitle={(item) =>
          `${item.date || ""} • ${item.category || ""}`
        }
        getItemThumb={(item) => item.image}
        renderBody={(item, idx) => (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Field label="Title">
              <input
                className={inputCls}
                value={item.title || ""}
                onChange={(e) => updateItem(idx, "title", e.target.value)}
              />
            </Field>
            <Field label="Date">
              <input
                className={inputCls}
                value={item.date || ""}
                onChange={(e) => updateItem(idx, "date", e.target.value)}
              />
            </Field>
            <Field label="Category (Builds Filter Tabs)">
              <input
                className={inputCls}
                value={item.category || ""}
                onChange={(e) => updateItem(idx, "category", e.target.value)}
              />
            </Field>
            <div className="sm:col-span-3">
              <ImageUploadDropzone
                label="Event Cover Photo"
                folder="university_cms/events"
                value={item.image || ""}
                onChange={(url) => updateItem(idx, "image", url)}
              />
            </div>
            <Field label="Link Slug">
              <input
                className={inputCls}
                value={item.slug || ""}
                onChange={(e) => updateItem(idx, "slug", e.target.value)}
              />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Excerpt">
                <input
                  className={inputCls}
                  value={item.excerpt || ""}
                  onChange={(e) => updateItem(idx, "excerpt", e.target.value)}
                />
              </Field>
            </div>
          </div>
        )}
      />
    </div>
  );
}
