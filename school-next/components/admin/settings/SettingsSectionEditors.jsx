"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import ImageUploadDropzone from "@/components/admin/ImageUploadDropzone";
import AdminRepeaterList from "@/components/admin/AdminRepeaterList";
import { Plus, Trash2, Sparkles, Globe } from "lucide-react";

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

const ACCENT_PRESETS = [
  { name: "Solar Amber", hex: "#f59e0b" },
  { name: "Academic Royal Blue", hex: "#2563eb" },
  { name: "Emerald Campus", hex: "#10b981" },
  { name: "Crimson Collegiate", hex: "#dc2626" },
  { name: "Indigo Scholar", hex: "#4f46e5" },
  { name: "Teal Horizon", hex: "#0d9488" },
];

const FONT_OPTIONS = [
  "Plus Jakarta Sans",
  "Inter",
  "DM Sans",
  "Manrope",
  "Outfit",
  "Merriweather",
];

/* ============================================================================
   1. INSTITUTIONAL IDENTITY & BRAND ASSETS EDITOR
   ============================================================================ */
export function BrandIdentityEditor({ data = {}, onChange }) {
  const update = (key, val) => onChange({ ...data, [key]: val });

  const updateContactSummary = (key, val) =>
    onChange({
      ...data,
      contactSummary: { ...(data.contactSummary || {}), [key]: val },
    });

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="sm:col-span-2">
          <Field label="Institution Full Name">
            <input
              className={inputCls}
              placeholder="e.g. Meridian International University"
              value={data.institutionName || ""}
              onChange={(e) => update("institutionName", e.target.value)}
            />
          </Field>
        </div>

        <Field label="Short Name / Navbar Monogram">
          <input
            className={inputCls}
            placeholder="e.g. Meridian"
            value={data.shortName || ""}
            onChange={(e) => update("shortName", e.target.value)}
          />
        </Field>
      </div>

      <Field label="Institutional Tagline / Motto">
        <input
          className={inputCls}
          placeholder="e.g. Excellence in Education, Research & Innovation"
          value={data.tagline || ""}
          onChange={(e) => update("tagline", e.target.value)}
        />
      </Field>

      {/* Brand Logo & Favicon Uploaders */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <ImageUploadDropzone
          label="Primary Institution Logo (PNG / SVG / WEBP)"
          folder="university_cms/branding"
          value={data.logoUrl || ""}
          onChange={(url) => update("logoUrl", url)}
          aspectHint="Transparent PNG or SVG recommended for light & dark headers"
        />

        <ImageUploadDropzone
          label="Browser Favicon / App Icon (Square)"
          folder="university_cms/branding"
          value={data.faviconUrl || ""}
          onChange={(url) => update("faviconUrl", url)}
          aspectHint="Square 1:1 icon (e.g. 512x512 PNG or SVG)"
        />
      </div>

      {/* Global Header/Footer Contact Summary */}
      <div className="space-y-3 rounded-2xl border border-border/80 bg-background/50 p-4">
        <h4 className="text-xs font-bold tracking-wider text-amber-500 uppercase">
          Global Header & Footer Contact Summary
        </h4>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Field label="Primary Admissions Email">
            <input
              type="email"
              className={inputCls}
              placeholder="admissions@institution.edu"
              value={data.contactSummary?.primaryEmail || ""}
              onChange={(e) =>
                updateContactSummary("primaryEmail", e.target.value)
              }
            />
          </Field>
          <Field label="Primary Phone Number">
            <input
              className={inputCls}
              placeholder="+977-1-0000000"
              value={data.contactSummary?.primaryPhone || ""}
              onChange={(e) =>
                updateContactSummary("primaryPhone", e.target.value)
              }
            />
          </Field>
          <Field label="Main Campus Address">
            <input
              className={inputCls}
              placeholder="Main Academic Campus, City"
              value={data.contactSummary?.campusAddress || ""}
              onChange={(e) =>
                updateContactSummary("campusAddress", e.target.value)
              }
            />
          </Field>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   2. THEME, ACCENT COLOR & TYPOGRAPHY EDITOR
   ============================================================================ */
export function ThemeAndTypographyEditor({
  theme = {},
  institutionName = "Academic Portal",
  tagline = "Excellence in Education, Research & Innovation",
  onChange,
}) {
  const accentColor = theme.accentColor || "#f59e0b";
  const fontFamily = theme.fontFamily || "Plus Jakarta Sans";
  const defaultMode = theme.defaultMode || "system";

  const updateTheme = (key, val) => onChange({ ...theme, [key]: val });

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Controls (7 Cols) */}
        <div className="space-y-5 lg:col-span-7">
          <div className="space-y-3 rounded-2xl border border-border/80 bg-background/50 p-4">
            <label className={labelCls}>Brand Accent Color</label>

            {/* Quick Institutional Presets */}
            <div className="flex flex-wrap gap-2">
              {ACCENT_PRESETS.map((preset) => {
                const isSelected =
                  accentColor.toLowerCase() === preset.hex.toLowerCase();
                return (
                  <button
                    key={preset.hex}
                    type="button"
                    onClick={() => updateTheme("accentColor", preset.hex)}
                    className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all ${
                      isSelected
                        ? "border-foreground bg-foreground/10 text-foreground shadow-xs"
                        : "border-border/80 bg-background text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <span
                      className="h-3.5 w-3.5 rounded-full border border-black/15"
                      style={{ backgroundColor: preset.hex }}
                    />
                    <span>{preset.name}</span>
                  </button>
                );
              })}
            </div>

            {/* Custom Hex Color Picker */}
            <div className="flex items-center gap-3 pt-1">
              <input
                type="color"
                aria-label="Pick brand accent color"
                value={accentColor}
                onChange={(e) => updateTheme("accentColor", e.target.value)}
                className="h-10 w-14 cursor-pointer rounded-xl border border-border bg-transparent p-1"
              />
              <input
                type="text"
                value={accentColor}
                onChange={(e) => updateTheme("accentColor", e.target.value)}
                placeholder="#f59e0b"
                className={`${inputCls} max-w-[160px] font-mono uppercase`}
              />
              <span className="text-xs text-muted-foreground">
                Used for buttons, active pills & highlights
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Primary Heading & UI Font">
              <select
                className={inputCls}
                value={fontFamily}
                onChange={(e) => updateTheme("fontFamily", e.target.value)}
              >
                {FONT_OPTIONS.map((font) => (
                  <option key={font} value={font}>
                    {font}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Default Visitor Color Mode">
              <select
                className={inputCls}
                value={defaultMode}
                onChange={(e) => updateTheme("defaultMode", e.target.value)}
              >
                <option value="system">System Preference (Auto)</option>
                <option value="light">Light Mode Default</option>
                <option value="dark">Dark Mode Default</option>
              </select>
            </Field>
          </div>
        </div>

        {/* Live Brand Preview Card (5 Cols) */}
        <div className="lg:col-span-5">
          <div className="rounded-3xl border border-border/80 bg-background/80 p-5 shadow-sm">
            <p className="text-[11px] font-bold tracking-widest text-muted-foreground uppercase">
              Live Brand Token Preview
            </p>

            <div
              className="mt-4 rounded-2xl border border-border/80 bg-card p-5 shadow-xs"
              style={{ fontFamily }}
            >
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold tracking-wider uppercase"
                style={{
                  backgroundColor: `${accentColor}20`,
                  color: accentColor,
                }}
              >
                <Sparkles className="h-3 w-3" />
                <span>Admissions Open</span>
              </span>

              <h3 className="mt-3 text-lg font-extrabold tracking-tight text-foreground">
                {institutionName || "Academic Portal"}
              </h3>

              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                {tagline || "Excellence in Education, Research & Innovation"}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <span
                  className="inline-flex items-center rounded-full px-4 py-1.5 text-xs font-bold text-slate-950 shadow-xs"
                  style={{ backgroundColor: accentColor }}
                >
                  Apply Now
                </span>
                <span className="inline-flex items-center rounded-full border border-border px-3.5 py-1.5 text-xs font-semibold text-foreground">
                  Explore Courses
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   3. NAVIGATION, FOOTER COLUMNS & SOCIAL CHANNELS EDITOR
   ============================================================================ */
export function NavigationAndFooterEditor({
  navigationLinks = [],
  socialLinks = [],
  footerColumns = [],
  onChangeNav,
  onChangeSocials,
  onChangeFooterColumns,
}) {
  const updateNav = (idx, key, val) => {
    onChangeNav(
      navigationLinks.map((item, i) =>
        i === idx ? { ...item, [key]: val } : item,
      ),
    );
  };

  const updateSocial = (idx, key, val) => {
    onChangeSocials(
      socialLinks.map((item, i) =>
        i === idx ? { ...item, [key]: val } : item,
      ),
    );
  };

  const updateFooterCol = (colIdx, key, val) => {
    onChangeFooterColumns(
      footerColumns.map((col, i) =>
        i === colIdx ? { ...col, [key]: val } : col,
      ),
    );
  };

  return (
    <div className="space-y-8">
      {/* Top Navbar Links */}
      <AdminRepeaterList
        title="Primary Header Navigation Links"
        subtitle="Displayed in the top navigation bar across all public pages."
        addLabel="Add Nav Link"
        items={navigationLinks}
        onAdd={() =>
          onChangeNav([
            ...navigationLinks,
            { label: "New Link", href: "/courses" },
          ])
        }
        onRemove={(idx) =>
          onChangeNav(navigationLinks.filter((_, i) => i !== idx))
        }
        onMove={(from, to) =>
          onChangeNav(moveArrayItem(navigationLinks, from, to))
        }
        getItemTitle={(item, idx) =>
          `#${idx + 1} • ${item.label || "Untitled"} (${item.href || "/"})`
        }
        renderBody={(item, idx) => (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Menu Label">
              <input
                className={inputCls}
                value={item.label || ""}
                onChange={(e) => updateNav(idx, "label", e.target.value)}
              />
            </Field>
            <Field label="Route Path or URL">
              <input
                className={inputCls}
                placeholder="e.g. /courses"
                value={item.href || ""}
                onChange={(e) => updateNav(idx, "href", e.target.value)}
              />
            </Field>
          </div>
        )}
      />

      {/* Footer Columns Builder */}
      <div className="border-t border-border/70 pt-6">
        <AdminRepeaterList
          title="Footer Link Columns"
          subtitle="Organize quick links, academic departments, and student resources in the site footer."
          addLabel="Add Footer Column"
          items={footerColumns}
          onAdd={() =>
            onChangeFooterColumns([
              ...footerColumns,
              {
                title: "Quick Links",
                links: [
                  { label: "Admissions", href: "/contact" },
                  { label: "Scholarships", href: "/scholarships" },
                ],
              },
            ])
          }
          onRemove={(idx) =>
            onChangeFooterColumns(footerColumns.filter((_, i) => i !== idx))
          }
          onMove={(from, to) =>
            onChangeFooterColumns(moveArrayItem(footerColumns, from, to))
          }
          getItemTitle={(col, idx) =>
            `Column #${idx + 1} • ${col.title || "Untitled Column"} (${
              Array.isArray(col.links) ? col.links.length : 0
            } links)`
          }
          renderBody={(col, colIdx) => {
            const links = Array.isArray(col.links) ? col.links : [];
            return (
              <div className="space-y-4">
                <Field label="Column Heading">
                  <input
                    className={inputCls}
                    value={col.title || ""}
                    onChange={(e) =>
                      updateFooterCol(colIdx, "title", e.target.value)
                    }
                  />
                </Field>

                <div className="space-y-2.5 rounded-xl border border-border/70 bg-background/50 p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold tracking-wider text-amber-500 uppercase">
                      Column Links ({links.length})
                    </span>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        updateFooterCol(colIdx, "links", [
                          ...links,
                          { label: "New Footer Link", href: "/" },
                        ])
                      }
                    >
                      <Plus className="mr-1 h-3.5 w-3.5" /> Add Link
                    </Button>
                  </div>

                  {links.map((lnk, lIdx) => (
                    <div
                      key={lIdx}
                      className="grid grid-cols-1 gap-2 sm:grid-cols-12"
                    >
                      <div className="sm:col-span-5">
                        <input
                          className={inputCls}
                          placeholder="Label"
                          value={lnk.label || ""}
                          onChange={(e) =>
                            updateFooterCol(
                              colIdx,
                              "links",
                              links.map((item, i) =>
                                i === lIdx
                                  ? { ...item, label: e.target.value }
                                  : item,
                              ),
                            )
                          }
                        />
                      </div>
                      <div className="sm:col-span-6">
                        <input
                          className={inputCls}
                          placeholder="/route-or-url"
                          value={lnk.href || ""}
                          onChange={(e) =>
                            updateFooterCol(
                              colIdx,
                              "links",
                              links.map((item, i) =>
                                i === lIdx
                                  ? { ...item, href: e.target.value }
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
                            updateFooterCol(
                              colIdx,
                              "links",
                              links.filter((_, i) => i !== lIdx),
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
              </div>
            );
          }}
        />
      </div>

      {/* Social Media Profiles */}
      <div className="border-t border-border/70 pt-6">
        <AdminRepeaterList
          compact
          title="Official Social Media Channels"
          addLabel="Add Social Channel"
          items={socialLinks}
          onAdd={() =>
            onChangeSocials([
              ...socialLinks,
              { platform: "LinkedIn", url: "https://linkedin.com" },
            ])
          }
          onRemove={(idx) =>
            onChangeSocials(socialLinks.filter((_, i) => i !== idx))
          }
          onMove={(from, to) =>
            onChangeSocials(moveArrayItem(socialLinks, from, to))
          }
          getItemTitle={(s, idx) =>
            `#${idx + 1} • ${s.platform || "Platform"} — ${s.url || ""}`
          }
          renderBody={(s, idx) => (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label="Platform Name">
                <input
                  className={inputCls}
                  placeholder="e.g. LinkedIn, YouTube, Instagram, Facebook"
                  value={s.platform || ""}
                  onChange={(e) =>
                    updateSocial(idx, "platform", e.target.value)
                  }
                />
              </Field>
              <Field label="Profile URL">
                <input
                  type="url"
                  className={inputCls}
                  placeholder="https://..."
                  value={s.url || ""}
                  onChange={(e) => updateSocial(idx, "url", e.target.value)}
                />
              </Field>
            </div>
          )}
        />
      </div>
    </div>
  );
}

/* ============================================================================
   4. GLOBAL SEO & OPENGRAPH METADATA EDITOR
   ============================================================================ */
export function SeoMetadataEditor({
  seo = {},
  institutionName = "Academic Portal",
  onChange,
}) {
  const update = (key, val) => onChange({ ...seo, [key]: val });

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <Field label="Default Browser Meta Title">
            <input
              className={inputCls}
              placeholder="e.g. Academic Portal — Admissions, Courses & Research"
              value={seo.metaTitle || ""}
              onChange={(e) => update("metaTitle", e.target.value)}
            />
          </Field>

          <Field label="Default Meta Description (150–160 characters ideal)">
            <textarea
              rows={3}
              className={inputCls}
              placeholder="Explore undergraduate and postgraduate programmes, merit scholarships, and campus life."
              value={seo.metaDescription || ""}
              onChange={(e) => update("metaDescription", e.target.value)}
            />
            <p className="mt-1 text-right text-[11px] text-muted-foreground">
              {(seo.metaDescription || "").length} / 160 characters
            </p>
          </Field>

          <ImageUploadDropzone
            label="Default Social Share Banner (OpenGraph 1200x630)"
            folder="university_cms/seo"
            value={seo.ogImageUrl || ""}
            onChange={(url) => update("ogImageUrl", url)}
            aspectHint="Displayed when links are shared on LinkedIn, WhatsApp, Facebook, or X"
          />
        </div>

        {/* Search Engine Snippet Preview */}
        <div className="lg:col-span-5">
          <div className="rounded-3xl border border-border/80 bg-background/80 p-5 shadow-sm">
            <div className="flex items-center gap-1.5 text-[11px] font-bold tracking-widest text-muted-foreground uppercase">
              <Globe className="h-3.5 w-3.5 text-amber-500" />
              <span>Search Result Snippet Preview</span>
            </div>

            <div className="mt-4 rounded-2xl border border-border/70 bg-card p-4">
              <p className="text-xs text-muted-foreground">
                https://www.your-institution.edu
              </p>
              <p className="mt-1 line-clamp-1 text-base font-semibold text-sky-600 dark:text-sky-400">
                {seo.metaTitle || `${institutionName} — Admissions & Programs`}
              </p>
              <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-muted-foreground">
                {seo.metaDescription ||
                  "Explore degree programmes, scholarships, campus events, and admissions."}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
