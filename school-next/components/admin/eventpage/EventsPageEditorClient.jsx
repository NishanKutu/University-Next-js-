"use client";

import * as React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  EventsHeroEditor,
  EventsListEditor,
} from "@/components/admin/eventpage/EventsSectionEditors";
import {
  defaultEventsHeroData,
  defaultTornadoItems,
} from "@/lib/eventsFallbackData";
import {
  Save,
  RotateCcw,
  ArrowUpRight,
  CheckCircle2,
  Orbit,
} from "lucide-react";

const RAW_API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
const API_BASE_URL = RAW_API_BASE.endsWith("/api")
  ? RAW_API_BASE
  : `${RAW_API_BASE}/api`;

const TABS = [
  { id: "events", label: "1. News Tornado & Chronicles" },
  { id: "hero", label: "2. Events Hero & Observatory" },
];

export default function EventsPageEditorClient({ initialData = {} }) {
  const buildMergedState = React.useCallback(
    (raw = {}) => ({
      hero: {
        ...defaultEventsHeroData,
        ...(raw.hero || {}),
        featuredStat: {
          ...defaultEventsHeroData.featuredStat,
          ...(raw.hero?.featuredStat || {}),
        },
        observatory: {
          ...defaultEventsHeroData.observatory,
          ...(raw.hero?.observatory || {}),
        },
      },
      itemsPerPage: Number(raw.itemsPerPage) || 7,
      items: Array.isArray(raw.items) ? raw.items : defaultTornadoItems,
    }),
    [],
  );

  const [formData, setFormData] = React.useState(() =>
    buildMergedState(initialData),
  );
  const [activeTab, setActiveTab] = React.useState("events");
  const [saving, setSaving] = React.useState(false);
  const [saveBanner, setSaveBanner] = React.useState("");

  const handleSave = async () => {
    setSaving(true);
    setSaveBanner("");
    try {
      const token =
        typeof window !== "undefined"
          ? window.localStorage.getItem("institutional_admin_token")
          : null;

      const res = await fetch(`${API_BASE_URL}/pages/events`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(formData),
      });
      if (!res.ok) throw new Error("API offline");
      setSaveBanner("Events & News Vortex changes published to MongoDB.");
    } catch {
      if (typeof window !== "undefined") {
        window.localStorage.setItem(
          "institutional_cms_events_draft",
          JSON.stringify(formData),
        );
      }
      setSaveBanner("Saved locally (connect Express backend to sync live).");
    } finally {
      setSaving(false);
      setTimeout(() => setSaveBanner(""), 4500);
    }
  };

  const handleReset = () => {
    setFormData(buildMergedState({}));
    setSaveBanner("Reset to default institutional Events & Chronicles.");
    setTimeout(() => setSaveBanner(""), 3500);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Top Header */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-border/80 bg-card/90 p-5 shadow-xs sm:p-6 lg:flex-row lg:items-center">
        <div>
          <div className="mb-1.5 inline-flex items-center gap-1.5 rounded-full border border-amber-500/35 bg-amber-500/10 px-3 py-0.5 text-[11px] font-bold tracking-widest text-amber-600 uppercase dark:text-amber-400">
            <Orbit className="h-3 w-3" />
            <span>Route: /events</span>
          </div>
          <h1 className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
            Events & News Vortex Editor
          </h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Manage 3D News Tornado chronicles, featured highlights, schedules,
            photo galleries, and the Campus Observatory hero.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleReset}
            className="rounded-full text-xs"
          >
            <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
            <span>Reset Defaults</span>
          </Button>

          <Button
            asChild
            variant="outline"
            size="sm"
            className="rounded-full text-xs"
          >
            <Link href="/events" target="_blank">
              <span>Preview /events</span>
              <ArrowUpRight className="ml-1 h-3.5 w-3.5 text-amber-500" />
            </Link>
          </Button>

          <Button
            type="button"
            size="sm"
            disabled={saving}
            onClick={handleSave}
            className="rounded-full bg-amber-500 px-5 text-xs font-semibold text-slate-950 hover:bg-amber-400"
          >
            <Save className="mr-1.5 h-3.5 w-3.5" />
            <span>{saving ? "Publishing..." : "Save & Publish"}</span>
          </Button>
        </div>
      </div>

      {saveBanner && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
          <span>{saveBanner}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 rounded-2xl border border-border/80 bg-card/80 p-2.5">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`cursor-pointer rounded-xl px-3.5 py-2 text-xs font-semibold transition-all ${
                isActive
                  ? "bg-amber-500 text-slate-950 shadow-xs"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Active Tab Panel */}
      <div className="rounded-3xl border border-border/80 bg-card/90 p-5 shadow-xs sm:p-7">
        {activeTab === "events" && (
          <EventsListEditor
            items={formData.items}
            itemsPerPage={formData.itemsPerPage}
            onChangeItems={(items) =>
              setFormData((prev) => ({ ...prev, items }))
            }
            onChangeItemsPerPage={(itemsPerPage) =>
              setFormData((prev) => ({ ...prev, itemsPerPage }))
            }
          />
        )}

        {activeTab === "hero" && (
          <EventsHeroEditor
            data={formData.hero}
            onChange={(hero) => setFormData((prev) => ({ ...prev, hero }))}
          />
        )}
      </div>
    </div>
  );
}
