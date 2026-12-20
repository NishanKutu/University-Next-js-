"use client";

import * as React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  BrandIdentityEditor,
  ThemeAndTypographyEditor,
  NavigationAndFooterEditor,
  SeoMetadataEditor,
} from "@/components/admin/settings/SettingsSectionEditors";
import {
  Save,
  RotateCcw,
  ArrowUpRight,
  CheckCircle2,
  Sliders,
} from "lucide-react";

const RAW_API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
const API_BASE_URL = RAW_API_BASE.endsWith("/api")
  ? RAW_API_BASE
  : `${RAW_API_BASE}/api`;

const DEFAULT_SETTINGS = {
  institutionName: "Academic Portal",
  shortName: "Portal",
  tagline: "Excellence in Education, Research & Innovation",
  logoUrl: "",
  faviconUrl: "",
  theme: {
    accentColor: "#f59e0b",
    fontFamily: "Plus Jakarta Sans",
    defaultMode: "system",
  },
  contactSummary: {
    primaryEmail: "admissions@institution.edu",
    primaryPhone: "+977-1-0000000",
    campusAddress: "Main Academic Campus",
  },
  navigationLinks: [
    { label: "Overview", href: "/" },
    { label: "Scholarships", href: "/scholarship-programs" },
    { label: "Events & News", href: "/events" },
    { label: "Contact", href: "/contact" },
    { label: "Courses", href: "/courses" },
  ],
  socialLinks: [
    { platform: "LinkedIn", url: "https://linkedin.com" },
    { platform: "YouTube", url: "https://youtube.com" },
  ],
  footerColumns: [
    {
      title: "Academics",
      links: [
        { label: "Undergraduate Programs", href: "/courses" },
        { label: "Postgraduate Degrees", href: "/courses" },
        { label: "Scholarships & Aid", href: "/scholarship-programs" },
      ],
    },
    {
      title: "Campus & Admissions",
      links: [
        { label: "News & Events", href: "/events" },
        { label: "Campus Map & Contact", href: "/contact" },
      ],
    },
  ],
  seo: {
    metaTitle: "Academic Portal — Admissions & Programs",
    metaDescription:
      "Explore degree programmes, scholarships, campus events, and admissions.",
    ogImageUrl: "",
  },
};

const TABS = [
  { id: "identity", label: "1. Identity & Brand Assets" },
  { id: "theme", label: "2. Theme & Typography" },
  { id: "navigation", label: "3. Navigation & Footer" },
  { id: "seo", label: "4. SEO & Social Metadata" },
];

export default function SettingsPageEditorClient({ initialData = {} }) {
  const buildMergedState = React.useCallback(
    (raw = {}) => ({
      ...DEFAULT_SETTINGS,
      ...raw,
      theme: {
        ...DEFAULT_SETTINGS.theme,
        ...(raw.theme || {}),
      },
      contactSummary: {
        ...DEFAULT_SETTINGS.contactSummary,
        ...(raw.contactSummary || {}),
      },
      navigationLinks: Array.isArray(raw.navigationLinks)
        ? raw.navigationLinks
        : DEFAULT_SETTINGS.navigationLinks,
      socialLinks: Array.isArray(raw.socialLinks)
        ? raw.socialLinks
        : DEFAULT_SETTINGS.socialLinks,
      footerColumns: Array.isArray(raw.footerColumns)
        ? raw.footerColumns
        : DEFAULT_SETTINGS.footerColumns,
      seo: {
        ...DEFAULT_SETTINGS.seo,
        ...(raw.seo || {}),
      },
    }),
    [],
  );

  const [formData, setFormData] = React.useState(() =>
    buildMergedState(initialData),
  );
  const [activeTab, setActiveTab] = React.useState("identity");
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

      const res = await fetch(`${API_BASE_URL}/settings`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || "API offline");
      }

      setSaveBanner("Global branding & site settings published to MongoDB.");
    } catch (error) {
      if (typeof window !== "undefined") {
        window.localStorage.setItem(
          "institutional_cms_settings_draft",
          JSON.stringify(formData),
        );
      }
      setSaveBanner(
        error.message === "API offline"
          ? "Saved locally (connect Express backend to sync live)."
          : `Saved locally (${error.message}).`,
      );
    } finally {
      setSaving(false);
      setTimeout(() => setSaveBanner(""), 4500);
    }
  };

  const handleReset = () => {
    setFormData(buildMergedState({}));
    setSaveBanner("Reset to default institutional settings.");
    setTimeout(() => setSaveBanner(""), 3500);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Top Header */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-border/80 bg-card/90 p-5 shadow-xs sm:p-6 lg:flex-row lg:items-center">
        <div>
          <div className="mb-1.5 inline-flex items-center gap-1.5 rounded-full border border-amber-500/35 bg-amber-500/10 px-3 py-0.5 text-[11px] font-bold tracking-widest text-amber-600 uppercase dark:text-amber-400">
            <Sliders className="h-3 w-3" />
            <span>Global Configuration</span>
          </div>
          <h1 className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
            Global Settings & Institutional Branding
          </h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Customize institution name, logo, brand accent palette, typography,
            navigation menus, footer columns, and site-wide SEO.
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
            <Link href="/" target="_blank">
              <span>Preview Live Site</span>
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
        {activeTab === "identity" && (
          <BrandIdentityEditor data={formData} onChange={setFormData} />
        )}

        {activeTab === "theme" && (
          <ThemeAndTypographyEditor
            theme={formData.theme}
            institutionName={formData.institutionName}
            tagline={formData.tagline}
            onChange={(theme) => setFormData((prev) => ({ ...prev, theme }))}
          />
        )}

        {activeTab === "navigation" && (
          <NavigationAndFooterEditor
            navigationLinks={formData.navigationLinks}
            socialLinks={formData.socialLinks}
            footerColumns={formData.footerColumns}
            onChangeNav={(navigationLinks) =>
              setFormData((prev) => ({ ...prev, navigationLinks }))
            }
            onChangeSocials={(socialLinks) =>
              setFormData((prev) => ({ ...prev, socialLinks }))
            }
            onChangeFooterColumns={(footerColumns) =>
              setFormData((prev) => ({ ...prev, footerColumns }))
            }
          />
        )}

        {activeTab === "seo" && (
          <SeoMetadataEditor
            seo={formData.seo}
            institutionName={formData.institutionName}
            onChange={(seo) => setFormData((prev) => ({ ...prev, seo }))}
          />
        )}
      </div>
    </div>
  );
}
