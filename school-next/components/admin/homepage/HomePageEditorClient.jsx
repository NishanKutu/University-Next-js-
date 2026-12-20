"use client";

import * as React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  HeroEditor,
  OrbitEditor,
  CourseEditor,
  JoinUsEditor,
  PartnerEditor,
  ScholarshipEditor,
  StoriesEditor,
  NewsEventsEditor,
} from "@/components/admin/homepage/HomeSectionEditors";
import { defaultHeroData } from "@/components/home/HeroSection";
import { defaultOrbitData } from "@/components/home/CampusOrbitSection";
import { defaultCourseData } from "@/components/home/OurCourseSection";
import { defaultJoinUsData } from "@/components/home/JoinUsSection";
import { defaultPartnerData } from "@/components/home/PartnerSection";
import { defaultScholarshipData } from "@/components/home/ScholarshipSection";
import { defaultStoriesData } from "@/components/home/ScholarshipStoriesSection";
import { defaultNewsEventsData } from "@/components/home/NewsEventsSection";
import {
  Save,
  RotateCcw,
  ArrowUpRight,
  CheckCircle2,
  Sparkles,
  Globe,
} from "lucide-react";

const RAW_API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
const API_BASE_URL = RAW_API_BASE.endsWith("/api")
  ? RAW_API_BASE
  : `${RAW_API_BASE}/api`;

const TABS = [
  { id: "hero", label: "1. Hero Portal" },
  { id: "orbit", label: "2. Campus Orbit" },
  { id: "courses", label: "3. Our Courses" },
  { id: "joinUs", label: "4. Join Us Genie" },
  { id: "partner", label: "5. University Partner" },
  { id: "scholarships", label: "6. Scholarships" },
  { id: "stories", label: "7. Scholar Stories" },
  { id: "newsEvents", label: "8. News & Events" },
  { id: "seo", label: "9. Homepage SEO" },
];

export default function HomePageEditorClient({ initialData = {} }) {
  const buildMergedState = React.useCallback((raw = {}) => {
    const hasSavedGallery = Array.isArray(raw.hero?.galleryImages);
    const hasSavedCourseLevels = Array.isArray(raw.courses?.levels);

    return {
      hero: {
        ...defaultHeroData,
        ...(raw.hero || {}),
        galleryImages: hasSavedGallery
          ? raw.hero.galleryImages.filter(
              (img) => img && typeof img.url === "string",
            )
          : defaultHeroData.galleryImages,
      },
      orbit: { ...defaultOrbitData, ...(raw.orbit || {}) },
      courses: {
        ...defaultCourseData,
        ...(raw.courses || {}),
        levels: hasSavedCourseLevels
          ? raw.courses.levels
          : defaultCourseData.levels,
      },
      joinUs: { ...defaultJoinUsData, ...(raw.joinUs || {}) },
      partner: { ...defaultPartnerData, ...(raw.partner || {}) },
      scholarships: { ...defaultScholarshipData, ...(raw.scholarships || {}) },
      stories: { ...defaultStoriesData, ...(raw.stories || {}) },
      newsEvents: { ...defaultNewsEventsData, ...(raw.newsEvents || {}) },
      seo: {
        metaTitle:
          raw.seo?.metaTitle ||
          "Academic Portal | Accredited Degrees, Research & Campus Life",
        metaDescription:
          raw.seo?.metaDescription ||
          "Discover globally recognized degrees in Computing, AI, Cybersecurity, and Business.",
        ogImage: raw.seo?.ogImage || "",
      },
    };
  }, []);

  const [formData, setFormData] = React.useState(() =>
    buildMergedState(initialData),
  );
  const [activeTab, setActiveTab] = React.useState("hero");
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

      const res = await fetch(`${API_BASE_URL}/pages/home`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(formData),
      });
      if (!res.ok) throw new Error("API offline");
      setSaveBanner("Homepage changes published to MongoDB.");
    } catch {
      if (typeof window !== "undefined") {
        window.localStorage.setItem(
          "institutional_cms_home_draft",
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
    setSaveBanner("Reset to default institutional homepage content.");
    setTimeout(() => setSaveBanner(""), 3500);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Top Sticky Editor Action Header */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-border/80 bg-card/90 p-5 shadow-xs sm:p-6 lg:flex-row lg:items-center">
        <div>
          <div className="mb-1.5 inline-flex items-center gap-1.5 rounded-full border border-amber-500/35 bg-amber-500/10 px-3 py-0.5 text-[11px] font-bold tracking-widest text-amber-600 uppercase dark:text-amber-400">
            <Sparkles className="h-3 w-3" />
            <span>Route: / (Landing Page)</span>
          </div>
          <h1 className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
            Homepage Content Editor
          </h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Edit any of the 8 homepage sections below. Fields map 1-to-1 to your
            public components.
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
              <span>Preview Home</span>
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

      {/* Status Toast Banner */}
      {saveBanner && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
          <span>{saveBanner}</span>
        </div>
      )}

      {/* Horizontal Section Selector Tabs */}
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

      {/* Active Section Editor Canvas */}
      <div className="rounded-3xl border border-border/80 bg-card/90 p-5 shadow-xs sm:p-7">
        {activeTab === "hero" && (
          <HeroEditor
            data={formData.hero}
            onChange={(hero) => setFormData((prev) => ({ ...prev, hero }))}
          />
        )}
        {activeTab === "orbit" && (
          <OrbitEditor
            data={formData.orbit}
            onChange={(orbit) => setFormData((prev) => ({ ...prev, orbit }))}
          />
        )}
        {activeTab === "courses" && (
          <CourseEditor
            data={formData.courses}
            onChange={(courses) =>
              setFormData((prev) => ({ ...prev, courses }))
            }
          />
        )}
        {activeTab === "joinUs" && (
          <JoinUsEditor
            data={formData.joinUs}
            onChange={(joinUs) => setFormData((prev) => ({ ...prev, joinUs }))}
          />
        )}
        {activeTab === "partner" && (
          <PartnerEditor
            data={formData.partner}
            onChange={(partner) =>
              setFormData((prev) => ({ ...prev, partner }))
            }
          />
        )}
        {activeTab === "scholarships" && (
          <ScholarshipEditor
            data={formData.scholarships}
            onChange={(scholarships) =>
              setFormData((prev) => ({ ...prev, scholarships }))
            }
          />
        )}
        {activeTab === "stories" && (
          <StoriesEditor
            data={formData.stories}
            onChange={(stories) =>
              setFormData((prev) => ({ ...prev, stories }))
            }
          />
        )}
        {activeTab === "newsEvents" && (
          <NewsEventsEditor
            data={formData.newsEvents}
            onChange={(newsEvents) =>
              setFormData((prev) => ({ ...prev, newsEvents }))
            }
          />
        )}
        {activeTab === "seo" && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-amber-500 uppercase">
              <Globe className="h-4 w-4" />
              <span>Homepage Search & OpenGraph Metadata</span>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-foreground">
                Meta Title
              </label>
              <input
                className="w-full rounded-xl border border-border/80 bg-background/90 px-3.5 py-2 text-sm text-foreground focus:border-amber-500 focus:outline-none"
                value={formData.seo?.metaTitle || ""}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    seo: { ...prev.seo, metaTitle: e.target.value },
                  }))
                }
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-foreground">
                Meta Description
              </label>
              <textarea
                rows={3}
                className="w-full rounded-xl border border-border/80 bg-background/90 px-3.5 py-2 text-sm text-foreground focus:border-amber-500 focus:outline-none"
                value={formData.seo?.metaDescription || ""}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    seo: { ...prev.seo, metaDescription: e.target.value },
                  }))
                }
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
