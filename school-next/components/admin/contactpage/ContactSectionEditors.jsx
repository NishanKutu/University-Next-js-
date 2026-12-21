"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import AdminRepeaterList from "@/components/admin/AdminRepeaterList";
import {
  Plus,
  Trash2,
  CheckCircle2,
  Clock,
  Inbox,
  RefreshCw,
} from "lucide-react";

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
   1. HEADER & CONTACT CHANNELS EDITOR (Matches ContactFormSection.jsx left col)
   ============================================================================ */
export function ContactChannelsEditor({
  header = {},
  channels = [],
  onChangeHeader,
  onChangeChannels,
}) {
  const updateHeader = (key, val) => onChangeHeader({ ...header, [key]: val });

  const updateChannel = (idx, key, val) => {
    onChangeChannels(
      channels.map((ch, i) => (i === idx ? { ...ch, [key]: val } : ch)),
    );
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Field label="Top Eyebrow Badge">
          <input
            className={inputCls}
            value={header.eyebrow || ""}
            onChange={(e) => updateHeader("eyebrow", e.target.value)}
          />
        </Field>
        <Field label="Title Prefix">
          <input
            className={inputCls}
            value={header.titlePrefix || ""}
            onChange={(e) => updateHeader("titlePrefix", e.target.value)}
          />
        </Field>
        <Field label="Title Highlight (Gold Gradient)">
          <input
            className={inputCls}
            value={header.titleHighlight || ""}
            onChange={(e) => updateHeader("titleHighlight", e.target.value)}
          />
        </Field>
      </div>

      <Field label="Intro Subtitle">
        <textarea
          rows={2}
          className={inputCls}
          value={header.subtitle || ""}
          onChange={(e) => updateHeader("subtitle", e.target.value)}
        />
      </Field>

      <div className="border-t border-border/70 pt-4">
        <AdminRepeaterList
          title="Contact Info Cards (Left Column)"
          addLabel="Add Contact Channel"
          items={channels}
          onAdd={() =>
            onChangeChannels([
              ...channels,
              {
                id: `ch-${Date.now()}`,
                icon: "phone",
                label: "Admissions Desk",
                value: "+977-01-5970099",
                href: "tel:+977015970099",
                subtext: "Available Sun–Fri, 8:00 AM – 5:00 PM",
                copyable: true,
              },
            ])
          }
          onRemove={(idx) =>
            onChangeChannels(channels.filter((_, i) => i !== idx))
          }
          onMove={(from, to) =>
            onChangeChannels(moveArrayItem(channels, from, to))
          }
          getItemTitle={(ch, idx) =>
            `#${idx + 1} • ${ch.label || "Contact Channel"}`
          }
          getItemSubtitle={(ch) => ch.value}
          renderBody={(ch, idx) => (
            <div className="space-y-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <Field label="Icon">
                  <select
                    className={inputCls}
                    value={ch.icon || "location"}
                    onChange={(e) => updateChannel(idx, "icon", e.target.value)}
                  >
                    <option value="location">Location Pin</option>
                    <option value="phone">Phone</option>
                    <option value="email">Email</option>
                    <option value="hours">Clock / Hours</option>
                    <option value="campus">Campus Building</option>
                  </select>
                </Field>
                <Field label="Card Label">
                  <input
                    className={inputCls}
                    value={ch.label || ""}
                    onChange={(e) =>
                      updateChannel(idx, "label", e.target.value)
                    }
                  />
                </Field>
                <Field label="Display Value">
                  <input
                    className={inputCls}
                    value={ch.value || ""}
                    onChange={(e) =>
                      updateChannel(idx, "value", e.target.value)
                    }
                  />
                </Field>
                <Field label="Optional Link (tel: / mailto: / https:)">
                  <input
                    className={inputCls}
                    placeholder="e.g. tel:+977015970012"
                    value={ch.href || ""}
                    onChange={(e) => updateChannel(idx, "href", e.target.value)}
                  />
                </Field>
                <div className="sm:col-span-2">
                  <Field label="Subtext">
                    <input
                      className={inputCls}
                      value={ch.subtext || ""}
                      onChange={(e) =>
                        updateChannel(idx, "subtext", e.target.value)
                      }
                    />
                  </Field>
                </div>
              </div>

              <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-foreground">
                <input
                  type="checkbox"
                  checked={Boolean(ch.copyable)}
                  onChange={(e) =>
                    updateChannel(idx, "copyable", e.target.checked)
                  }
                  className="h-4 w-4 rounded accent-amber-500"
                />
                <span>Show One-Click &ldquo;Copy&rdquo; Button on Card</span>
              </label>
            </div>
          )}
        />
      </div>
    </div>
  );
}

/* ============================================================================
   2. DYNAMIC FORM CONFIG, QUICK TOPICS & CUSTOM FIELDS BUILDER
   ============================================================================ */
export function ContactFormBuilderEditor({
  formConfig = {},
  quickTopics = [],
  formFields = [],
  onChangeConfig,
  onChangeQuickTopics,
  onChangeFields,
}) {
  const updateCfg = (key, val) => onChangeConfig({ ...formConfig, [key]: val });

  const updateField = (idx, key, val) => {
    onChangeFields(
      formFields.map((f, i) => (i === idx ? { ...f, [key]: val } : f)),
    );
  };

  return (
    <div className="space-y-6">
      {/* Form Card Copy */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Form Eyebrow Badge">
          <input
            className={inputCls}
            value={formConfig.badge || ""}
            onChange={(e) => updateCfg("badge", e.target.value)}
          />
        </Field>
        <Field label="Form Heading">
          <input
            className={inputCls}
            value={formConfig.heading || ""}
            onChange={(e) => updateCfg("heading", e.target.value)}
          />
        </Field>
        <div className="sm:col-span-2">
          <Field label="Form Description">
            <input
              className={inputCls}
              value={formConfig.description || ""}
              onChange={(e) => updateCfg("description", e.target.value)}
            />
          </Field>
        </div>
        <Field label="Submit Button Text">
          <input
            className={inputCls}
            value={formConfig.submitLabel || ""}
            onChange={(e) => updateCfg("submitLabel", e.target.value)}
          />
        </Field>
        <Field label="Success Reset Button Text">
          <input
            className={inputCls}
            placeholder="e.g. Send Another Inquiry"
            value={formConfig.resetLabel || ""}
            onChange={(e) => updateCfg("resetLabel", e.target.value)}
          />
        </Field>
        <Field label="Success Alert Title">
          <input
            className={inputCls}
            value={formConfig.successTitle || ""}
            onChange={(e) => updateCfg("successTitle", e.target.value)}
          />
        </Field>
        <Field label="Success Confirmation Message">
          <input
            className={inputCls}
            value={formConfig.successMessage || ""}
            onChange={(e) => updateCfg("successMessage", e.target.value)}
          />
        </Field>
      </div>

      {/* Quick Topic Pre-Fill Chips */}
      <div className="space-y-3 rounded-2xl border border-border/80 bg-background/50 p-4">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-xs font-bold tracking-wider text-amber-500 uppercase">
              Quick Topic Pre-Fill Chips ({quickTopics.length})
            </h4>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              Clickable pills above the form that auto-select the matching
              Department option.
            </p>
          </div>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() =>
              onChangeQuickTopics([...quickTopics, "Admissions & Degrees"])
            }
            className="rounded-full border-amber-500/40 text-xs hover:bg-amber-500/10"
          >
            <Plus className="mr-1 h-3.5 w-3.5 text-amber-500" />
            <span>Add Topic Chip</span>
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {quickTopics.map((topic, tIdx) => (
            <div key={tIdx} className="flex items-center gap-2">
              <input
                className={inputCls}
                value={topic || ""}
                onChange={(e) =>
                  onChangeQuickTopics(
                    quickTopics.map((item, i) =>
                      i === tIdx ? e.target.value : item,
                    ),
                  )
                }
              />
              <Button
                type="button"
                size="icon"
                variant="ghost"
                onClick={() =>
                  onChangeQuickTopics(quickTopics.filter((_, i) => i !== tIdx))
                }
                className="h-9 w-9 shrink-0 text-destructive hover:bg-destructive/10"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      </div>

      {/* Dynamic Form Fields Repeater */}
      <div className="border-t border-border/70 pt-4">
        <AdminRepeaterList
          title="Dynamic Inquiry Form Fields"
          subtitle="Add, reorder, disable, or customize any input field rendered on /contact."
          addLabel="Add Form Field"
          items={formFields}
          onAdd={() => {
            const stamp = Date.now().toString().slice(-4);
            onChangeFields([
              ...formFields,
              {
                id: `fld-${Date.now()}`,
                name: `customField_${stamp}`,
                label: "New Custom Question",
                type: "text",
                placeholder: "Enter your answer...",
                colSpan: "half",
                required: false,
                enabled: true,
                options: [],
              },
            ]);
          }}
          onRemove={(idx) =>
            onChangeFields(formFields.filter((_, i) => i !== idx))
          }
          onMove={(from, to) =>
            onChangeFields(moveArrayItem(formFields, from, to))
          }
          getItemTitle={(fld, idx) =>
            `#${idx + 1} • ${fld.label || "Untitled Field"} (${fld.type || "text"}) ${
              fld.enabled === false ? "[Disabled]" : ""
            }`
          }
          getItemSubtitle={(fld) =>
            `${fld.colSpan === "full" ? "Full Width" : "Half Width"} • ${
              fld.required ? "Required" : "Optional"
            }`
          }
          renderBody={(fld, idx) => (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                <div className="sm:col-span-2">
                  <Field label="Field Label">
                    <input
                      className={inputCls}
                      value={fld.label || ""}
                      onChange={(e) =>
                        updateField(idx, "label", e.target.value)
                      }
                    />
                  </Field>
                </div>
                <Field label="Input Key (JSON name)">
                  <input
                    className={inputCls}
                    value={fld.name || ""}
                    onChange={(e) => updateField(idx, "name", e.target.value)}
                  />
                </Field>
                <Field label="Field Type">
                  <select
                    className={inputCls}
                    value={fld.type || "text"}
                    onChange={(e) => updateField(idx, "type", e.target.value)}
                  >
                    <option value="text">Text</option>
                    <option value="email">Email</option>
                    <option value="tel">Phone (tel)</option>
                    <option value="select">Dropdown (select)</option>
                    <option value="textarea">Multi-line (textarea)</option>
                    <option value="checkbox">Checkbox</option>
                    <option value="date">Date</option>
                    <option value="number">Number</option>
                  </select>
                </Field>

                <div className="sm:col-span-2">
                  <Field label="Placeholder">
                    <input
                      className={inputCls}
                      value={fld.placeholder || ""}
                      onChange={(e) =>
                        updateField(idx, "placeholder", e.target.value)
                      }
                    />
                  </Field>
                </div>

                <Field label="Column Width">
                  <select
                    className={inputCls}
                    value={fld.colSpan || "half"}
                    onChange={(e) =>
                      updateField(idx, "colSpan", e.target.value)
                    }
                  >
                    <option value="half">Half Width (50%)</option>
                    <option value="full">Full Width (100%)</option>
                  </select>
                </Field>

                <div className="flex flex-wrap items-end gap-4 pb-2">
                  <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-foreground">
                    <input
                      type="checkbox"
                      checked={fld.enabled !== false}
                      onChange={(e) =>
                        updateField(idx, "enabled", e.target.checked)
                      }
                      className="h-4 w-4 rounded accent-amber-500"
                    />
                    <span>Active</span>
                  </label>

                  <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-foreground">
                    <input
                      type="checkbox"
                      checked={Boolean(fld.required)}
                      onChange={(e) =>
                        updateField(idx, "required", e.target.checked)
                      }
                      className="h-4 w-4 rounded accent-amber-500"
                    />
                    <span>Required</span>
                  </label>
                </div>
              </div>

              {fld.type === "textarea" && (
                <div className="max-w-xs">
                  <Field label="Textarea Rows">
                    <input
                      type="number"
                      min={2}
                      max={12}
                      className={inputCls}
                      value={fld.rows || 4}
                      onChange={(e) =>
                        updateField(
                          idx,
                          "rows",
                          parseInt(e.target.value, 10) || 4,
                        )
                      }
                    />
                  </Field>
                </div>
              )}

              {/* Dropdown Options Editor when type === "select" */}
              {fld.type === "select" && (
                <div className="space-y-2.5 rounded-xl border border-border/70 bg-card/70 p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold tracking-wider text-amber-500 uppercase">
                      Dropdown Options ({(fld.options || []).length})
                    </span>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        updateField(idx, "options", [
                          ...(fld.options || []),
                          "New Option",
                        ])
                      }
                    >
                      <Plus className="mr-1 h-3.5 w-3.5" /> Add Option
                    </Button>
                  </div>

                  {(fld.options || []).map((opt, oIdx) => {
                    const optText =
                      typeof opt === "string" ? opt : opt?.label || "";
                    return (
                      <div key={oIdx} className="flex items-center gap-2">
                        <input
                          className={inputCls}
                          value={optText}
                          onChange={(e) =>
                            updateField(
                              idx,
                              "options",
                              (fld.options || []).map((item, i) =>
                                i === oIdx ? e.target.value : item,
                              ),
                            )
                          }
                        />
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          onClick={() =>
                            updateField(
                              idx,
                              "options",
                              (fld.options || []).filter((_, i) => i !== oIdx),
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
              )}
            </div>
          )}
        />
      </div>
    </div>
  );
}

/* ============================================================================
   3. CAMPUS MAP, MULTI-CAMPUS TABS & LANDMARKS EDITOR (Matches ContactMapSection)
   ============================================================================ */
export function ContactMapEditor({ data = {}, onChange }) {
  const landmarks = data.landmarks || [];
  const campuses = data.campuses || [];
  const update = (key, val) => onChange({ ...data, [key]: val });

  const updateLandmark = (idx, key, val) => {
    update(
      "landmarks",
      landmarks.map((lm, i) => (i === idx ? { ...lm, [key]: val } : lm)),
    );
  };

  const updateCampus = (idx, key, val) => {
    update(
      "campuses",
      campuses.map((cp, i) => (i === idx ? { ...cp, [key]: val } : cp)),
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
        <Field label="Section Title">
          <input
            className={inputCls}
            value={data.title || ""}
            onChange={(e) => update("title", e.target.value)}
          />
        </Field>
        <Field label="Directions Button Label">
          <input
            className={inputCls}
            value={data.directionsLabel || ""}
            onChange={(e) => update("directionsLabel", e.target.value)}
          />
        </Field>
      </div>

      <Field label="Section Subtitle">
        <input
          className={inputCls}
          value={data.subtitle || ""}
          onChange={(e) => update("subtitle", e.target.value)}
        />
      </Field>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Primary Campus Name">
          <input
            className={inputCls}
            value={data.campusName || ""}
            onChange={(e) => update("campusName", e.target.value)}
          />
        </Field>
        <Field label="Primary Campus Address">
          <input
            className={inputCls}
            value={data.address || ""}
            onChange={(e) => update("address", e.target.value)}
          />
        </Field>
      </div>

      {/* Primary Coordinates & Zoom */}
      <div className="grid grid-cols-1 gap-4 rounded-2xl border border-border/80 bg-background/50 p-4 sm:grid-cols-3">
        <Field label="Latitude (° N)">
          <input
            type="number"
            step="any"
            className={inputCls}
            value={data.lat ?? 27.6788}
            onChange={(e) => update("lat", parseFloat(e.target.value) || 0)}
          />
        </Field>
        <Field label="Longitude (° E)">
          <input
            type="number"
            step="any"
            className={inputCls}
            value={data.lng ?? 85.3806}
            onChange={(e) => update("lng", parseFloat(e.target.value) || 0)}
          />
        </Field>
        <Field label="Zoom Level (1–20)">
          <input
            type="number"
            min={1}
            max={20}
            className={inputCls}
            value={data.zoom ?? 15}
            onChange={(e) => update("zoom", parseInt(e.target.value, 10) || 15)}
          />
        </Field>
        <div className="sm:col-span-3">
          <Field label="Optional Custom Map Iframe Embed URL (Overrides lat/lng if pasted)">
            <input
              className={inputCls}
              placeholder="Leave empty to auto-generate Google Maps embed from coordinates above..."
              value={data.embedUrl || ""}
              onChange={(e) => update("embedUrl", e.target.value)}
            />
          </Field>
        </div>
      </div>

      {/* Multi-Campus Switcher Tabs Repeater */}
      <div className="border-t border-border/70 pt-4">
        <AdminRepeaterList
          title="Multi-Campus Switcher Tabs (Optional)"
          subtitle="Adding 2 or more campuses renders interactive campus switcher tabs above the map."
          addLabel="Add Campus Wing"
          items={campuses}
          onAdd={() =>
            update("campuses", [
              ...campuses,
              {
                id: `camp-${Date.now()}`,
                label: "City Innovation Wing",
                address: "Kathmandu Valley, Nepal",
                lat: 27.705,
                lng: 85.324,
                zoom: 15,
              },
            ])
          }
          onRemove={(idx) =>
            update(
              "campuses",
              campuses.filter((_, i) => i !== idx),
            )
          }
          onMove={(from, to) =>
            update("campuses", moveArrayItem(campuses, from, to))
          }
          getItemTitle={(cp, idx) =>
            `Campus #${idx + 1} • ${cp.label || "Untitled Campus"}`
          }
          getItemSubtitle={(cp) => cp.address}
          renderBody={(cp, idx) => (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <Field label="Tab Label">
                <input
                  className={inputCls}
                  value={cp.label || ""}
                  onChange={(e) => updateCampus(idx, "label", e.target.value)}
                />
              </Field>
              <div className="sm:col-span-2">
                <Field label="Street Address">
                  <input
                    className={inputCls}
                    value={cp.address || ""}
                    onChange={(e) =>
                      updateCampus(idx, "address", e.target.value)
                    }
                  />
                </Field>
              </div>
              <Field label="Latitude (° N)">
                <input
                  type="number"
                  step="any"
                  className={inputCls}
                  value={cp.lat ?? 27.6788}
                  onChange={(e) =>
                    updateCampus(idx, "lat", parseFloat(e.target.value) || 0)
                  }
                />
              </Field>
              <Field label="Longitude (° E)">
                <input
                  type="number"
                  step="any"
                  className={inputCls}
                  value={cp.lng ?? 85.3806}
                  onChange={(e) =>
                    updateCampus(idx, "lng", parseFloat(e.target.value) || 0)
                  }
                />
              </Field>
              <Field label="Zoom (1–20)">
                <input
                  type="number"
                  min={1}
                  max={20}
                  className={inputCls}
                  value={cp.zoom ?? 15}
                  onChange={(e) =>
                    updateCampus(
                      idx,
                      "zoom",
                      parseInt(e.target.value, 10) || 15,
                    )
                  }
                />
              </Field>
            </div>
          )}
        />
      </div>

      {/* Nearby Landmarks Repeater */}
      <div className="border-t border-border/70 pt-4">
        <AdminRepeaterList
          title="Nearby Landmarks Strip"
          addLabel="Add Landmark"
          items={landmarks}
          onAdd={() =>
            update("landmarks", [
              ...landmarks,
              {
                id: `lm-${Date.now()}`,
                label: "New Campus Landmark",
                distance: "5 mins walk",
              },
            ])
          }
          onRemove={(idx) =>
            update(
              "landmarks",
              landmarks.filter((_, i) => i !== idx),
            )
          }
          onMove={(from, to) =>
            update("landmarks", moveArrayItem(landmarks, from, to))
          }
          getItemTitle={(lm, idx) =>
            `#${idx + 1} • ${lm.label || "Landmark"} ${
              lm.distance ? `(${lm.distance})` : ""
            }`
          }
          renderBody={(lm, idx) => (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label="Landmark Name">
                <input
                  className={inputCls}
                  value={lm.label || ""}
                  onChange={(e) => updateLandmark(idx, "label", e.target.value)}
                />
              </Field>
              <Field label="Distance / Travel Time">
                <input
                  className={inputCls}
                  placeholder="e.g. 5 mins walk"
                  value={lm.distance || ""}
                  onChange={(e) =>
                    updateLandmark(idx, "distance", e.target.value)
                  }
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
   4. SUBMITTED INQUIRIES INBOX VIEWER
   ============================================================================ */
export function ContactInquiriesInbox({
  inquiries = [],
  loading,
  onRefresh,
  onStatusChange,
  onDelete,
}) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h4 className="text-xs font-bold tracking-wider text-amber-500 uppercase">
            Student & Visitor Submissions ({inquiries.length})
          </h4>
          <p className="text-[11px] text-muted-foreground">
            Live submissions captured from the public /contact inquiry form.
          </p>
        </div>

        <Button type="button" size="sm" variant="outline" onClick={onRefresh}>
          <RefreshCw className="mr-1.5 h-3.5 w-3.5" /> Refresh Inbox
        </Button>
      </div>

      {loading ? (
        <p className="py-8 text-center text-xs text-muted-foreground">
          Loading inquiries...
        </p>
      ) : inquiries.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border/80 bg-background/40 py-12 text-center">
          <Inbox className="h-8 w-8 text-muted-foreground/60" />
          <p className="mt-2 text-sm font-semibold text-foreground">
            No inquiries received yet
          </p>
          <p className="text-xs text-muted-foreground">
            Submissions sent on /contact will appear here immediately.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {inquiries.map((item) => {
            const entries = Object.entries(item.formData || item || {}).filter(
              ([k]) =>
                !["_id", "__v", "status", "createdAt", "updatedAt"].includes(k),
            );
            const statusLower = String(item.status || "new").toLowerCase();
            const isResolved = statusLower === "resolved";

            return (
              <div
                key={item._id}
                className="rounded-2xl border border-border/80 bg-background/60 p-4 sm:p-5"
              >
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-3">
                  <div className="flex items-center gap-2 text-xs">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                        isResolved
                          ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                          : "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                      }`}
                    >
                      {isResolved ? (
                        <CheckCircle2 className="h-3 w-3" />
                      ) : (
                        <Clock className="h-3 w-3" />
                      )}
                      {item.status || "new"}
                    </span>
                    <span className="text-muted-foreground">
                      {item.createdAt
                        ? new Date(item.createdAt).toLocaleString()
                        : ""}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      value={statusLower}
                      onChange={(e) => onStatusChange(item._id, e.target.value)}
                      className="rounded-lg border border-border bg-card px-2.5 py-1 text-xs font-medium text-foreground"
                    >
                      <option value="new">New</option>
                      <option value="reviewed">Reviewed</option>
                      <option value="replied">Replied</option>
                      <option value="resolved">Resolved</option>
                    </select>

                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      onClick={() => onDelete(item._id)}
                      className="h-8 w-8 text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {entries.map(([key, val]) => (
                    <div
                      key={key}
                      className={String(val).length > 60 ? "sm:col-span-2" : ""}
                    >
                      <p className="text-[10px] font-bold tracking-wider text-muted-foreground uppercase">
                        {key}
                      </p>
                      <p className="mt-0.5 text-xs font-medium text-foreground sm:text-sm">
                        {typeof val === "boolean"
                          ? val
                            ? "Yes"
                            : "No"
                          : String(val || "—")}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
