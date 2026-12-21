"use client";

import * as React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Home,
  BookOpen,
  Award,
  CalendarDays,
  MapPin,
  Settings,
  Inbox,
  Users,
  ArrowUpRight,
  Sparkles,
  Plus,
  CheckCircle2,
  Clock,
  GraduationCap,
  ShieldCheck,
} from "lucide-react";

import { API_BASE_URL } from "@/lib/authSession";

const PAGE_EDITORS = [
  {
    id: "home",
    title: "Homepage Editor",
    route: "/",
    editorHref: "/admin/home",
    icon: Home,
    sectionsCount: "8 Sections + SEO",
    description:
      "Edit Hero banner, Campus Orbit nodes, Course highlights, Partner logos, Scholarship preview cards, Scholar stories, and News carousel.",
  },
  {
    id: "courses",
    title: "Courses & Curriculum Editor",
    route: "/courses",
    editorHref: "/admin/courses",
    icon: BookOpen,
    sectionsCount: "Hero + Degrees + Matrix",
    description:
      "Add or update BSc/BA/MSc/MBA degrees, year-by-year semester modules, credit loads, entry requirements, and career pathways.",
  },
  {
    id: "scholarships",
    title: "Scholarships Editor",
    route: "/scholarship-programs",
    editorHref: "/admin/scholarships",
    icon: Award,
    sectionsCount: "Hero + Tiers + Estimator",
    description:
      "Manage tuition waiver percentages, GPA cutoffs for the Merit Estimator, eligibility criteria, required documents, and FAQs.",
  },
  {
    id: "events",
    title: "Events & News Vortex Editor",
    route: "/events",
    editorHref: "/admin/events",
    icon: CalendarDays,
    sectionsCount: "Hero + Vortex Chronicles",
    description:
      "Publish campus events, toggle Featured status in the 3D News Tornado, upload gallery photos, and configure event schedules.",
  },
  {
    id: "contact",
    title: "Contact & Campus Map Editor",
    route: "/contact",
    editorHref: "/admin/contact",
    icon: MapPin,
    sectionsCount: "Channels + Dynamic Form + GPS",
    description:
      "Customize contact hotlines, add or reorder dynamic inquiry form fields, set campus GPS coordinates, and manage transit landmarks.",
  },
  {
    id: "settings",
    title: "Global Branding, Footer & SEO",
    route: "All Public Routes",
    editorHref: "/admin/settings",
    icon: Settings,
    sectionsCount: "Brand + Nav + Footer + SEO",
    description:
      "Configure institution name, logo, accent color, font family, navigation links, footer columns, and default OpenGraph metadata.",
  },
];

function normalizeInquiries(rawList) {
  if (!Array.isArray(rawList)) return [];
  return rawList.map((item, idx) => {
    const fd =
      item?.formData && typeof item.formData === "object" ? item.formData : {};
    const rawStatus = String(item?.status || "new")
      .trim()
      .toLowerCase();
    const statusLabel =
      rawStatus.charAt(0).toUpperCase() + rawStatus.slice(1);
    return {
      ...item,
      id: String(item._id || item.id || item.refId || `inq-${idx}`),
      refId:
        item.refId ||
        item.referenceId ||
        (item._id
          ? `INQ-${String(item._id).slice(-6).toUpperCase()}`
          : `INQ-${idx + 1}`),
      fullName:
        fd.fullName ||
        fd.name ||
        item.fullName ||
        item.name ||
        "Prospective Student",
      department:
        fd.department ||
        fd.subject ||
        item.department ||
        item.subject ||
        "General Inquiry",
      programInterest:
        fd.programInterest ||
        fd.programme ||
        fd.program ||
        item.programInterest ||
        "",
      message: fd.message || fd.inquiry || item.message || "",
      status: statusLabel,
    };
  });
}

async function fetchJsonSafe(url) {
  try {
    const res = await fetch(url, { cache: "no-store", credentials: "include" });
    if (!res.ok) return null;
    const json = await res.json();
    return json?.data ?? json ?? null;
  } catch {
    return null;
  }
}

export default function AdminDashboardClient({
  metrics = {},
  recentInquiries = [],
}) {
  const [inquiryFilter, setInquiryFilter] = React.useState("All");
  const [inquiries, setInquiries] = React.useState(() =>
    normalizeInquiries(recentInquiries),
  );
  const [liveCounts, setLiveCounts] = React.useState({
    totalCourses: metrics.totalCourses ?? 1,
    totalScholarships: metrics.totalScholarships ?? 1,
    totalEvents: metrics.totalEvents ?? 1,
  });

  const syncDashboardData = React.useCallback(async () => {
    const [inquiriesRaw, coursesPage, scholarshipsPage, eventsPage] =
      await Promise.all([
        fetchJsonSafe(`${API_BASE_URL}/contact`),
        fetchJsonSafe(`${API_BASE_URL}/pages/courses`),
        fetchJsonSafe(`${API_BASE_URL}/pages/scholarships`),
        fetchJsonSafe(`${API_BASE_URL}/pages/events`),
      ]);

    if (Array.isArray(inquiriesRaw)) {
      setInquiries(normalizeInquiries(inquiriesRaw));
    }

    setLiveCounts((prev) => ({
      totalCourses: Array.isArray(coursesPage?.courses)
        ? coursesPage.courses.filter((c) => c.enabled !== false).length
        : prev.totalCourses,
      totalScholarships: Array.isArray(scholarshipsPage?.programs)
        ? scholarshipsPage.programs.filter((s) => s.enabled !== false).length
        : prev.totalScholarships,
      totalEvents: Array.isArray(eventsPage?.items)
        ? eventsPage.items.filter((e) => e.enabled !== false).length
        : prev.totalEvents,
    }));
  }, []);

  React.useEffect(() => {
    const initialTimer = setTimeout(() => {
      void syncDashboardData();
    }, 0);
    const interval = setInterval(() => {
      void syncDashboardData();
    }, 5000);
    const handleSync = () => {
      void syncDashboardData();
    };

    window.addEventListener("focus", handleSync);
    window.addEventListener("inquiries:updated", handleSync);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
      window.removeEventListener("focus", handleSync);
      window.removeEventListener("inquiries:updated", handleSync);
    };
  }, [syncDashboardData]);

  const unreadCount = inquiries.filter(
    (i) => (i.status || "New").toLowerCase() === "new",
  ).length;

  const kpiCards = [
    {
      label: "Admissions Inquiries",
      value: inquiries.length,
      subtext: `${unreadCount} awaiting advisor reply`,
      icon: Inbox,
      href: "/admin/inquiries",
    },
    {
      label: "Active Degree Courses",
      value: liveCounts.totalCourses,
      subtext: "Undergraduate & Postgraduate",
      icon: BookOpen,
      href: "/admin/courses",
    },
    {
      label: "Scholarship Programmes",
      value: liveCounts.totalScholarships,
      subtext: "Up to 100% tuition coverage",
      icon: Award,
      href: "/admin/scholarships",
    },
    {
      label: "Published Events & News",
      value: liveCounts.totalEvents,
      subtext: "Live in 3D News Vortex",
      icon: CalendarDays,
      href: "/admin/events",
    },
  ];

  const filteredInquiries = React.useMemo(() => {
    if (inquiryFilter === "All") return inquiries;
    const filterKey = inquiryFilter.toLowerCase();
    return inquiries.filter(
      (item) => String(item.status || "new").toLowerCase() === filterKey,
    );
  }, [inquiries, inquiryFilter]);

  const toggleInquiryStatus = async (item) => {
    const isNew = String(item.status || "new").toLowerCase() === "new";
    const nextStatusApi = isNew ? "replied" : "new";
    const nextStatusLabel = isNew ? "Replied" : "New";
    const targetId = item._id || item.id;

    setInquiries((prev) =>
      prev.map((entry) =>
        entry.id === item.id ? { ...entry, status: nextStatusLabel } : entry,
      ),
    );

    try {
      let res = await fetch(`${API_BASE_URL}/contact/${targetId}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatusApi }),
      });

      if (res.status === 404 || res.status === 405) {
        res = await fetch(`${API_BASE_URL}/contact/${targetId}`, {
          method: "PUT",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: nextStatusApi }),
        });
      }

      if (res.ok) {
        window.dispatchEvent(new Event("inquiries:updated"));
      }
    } catch {
      void syncDashboardData();
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-10">
      {/* ---------------- WELCOME HEADER & QUICK CREATE ACTIONS ---------------- */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-border/80 bg-card/85 p-6 shadow-sm sm:p-8 lg:flex-row lg:items-center">
        <div>
          <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-amber-500/35 bg-amber-500/10 px-3 py-1 text-[11px] font-bold tracking-widest text-amber-600 uppercase dark:text-amber-400">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Institutional Control Center</span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            Admin CMS Dashboard
          </h1>
          <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-muted-foreground sm:text-sm">
            Every section below maps 1-to-1 with your public Next.js frontend.
            Select a page editor to customize content, media, or dynamic forms.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            asChild
            size="sm"
            className="rounded-full bg-amber-500 px-4 text-xs font-semibold text-slate-950 hover:bg-amber-400"
          >
            <Link href="/admin/events">
              <Plus className="mr-1.5 h-3.5 w-3.5" />
              <span>New Event</span>
            </Link>
          </Button>

          <Button
            asChild
            size="sm"
            variant="outline"
            className="rounded-full px-4 text-xs font-semibold hover:border-amber-500/50"
          >
            <Link href="/admin/scholarships">
              <Plus className="mr-1.5 h-3.5 w-3.5 text-amber-500" />
              <span>New Scholarship</span>
            </Link>
          </Button>

          <Button
            asChild
            size="sm"
            variant="outline"
            className="rounded-full px-4 text-xs font-semibold hover:border-amber-500/50"
          >
            <Link href="/admin/courses">
              <Plus className="mr-1.5 h-3.5 w-3.5 text-amber-500" />
              <span>New Course</span>
            </Link>
          </Button>
        </div>
      </div>

      {/* ---------------- 4 EXECUTIVE KPI CARDS ---------------- */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpiCards.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Link
              key={kpi.label}
              href={kpi.href}
              className="group rounded-2xl border border-border/80 bg-card/85 p-5 shadow-xs transition-all hover:border-amber-500/50 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-muted-foreground">
                  {kpi.label}
                </span>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 transition-transform group-hover:scale-105 dark:text-amber-400">
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 text-3xl font-extrabold tracking-tight text-foreground">
                {kpi.value}
              </p>
              <p className="mt-1 flex items-center justify-between text-xs text-muted-foreground">
                <span>{kpi.subtext}</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-amber-500 opacity-75 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </p>
            </Link>
          );
        })}
      </div>

      {/* ---------------- PAGE & CONTENT CMS EDITORS GRID ---------------- */}
      <div>
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-extrabold tracking-tight text-foreground sm:text-xl">
              Frontend Page Content Editors
            </h2>
            <p className="text-xs text-muted-foreground">
              Manage every changeable section, image, array, and SEO tag across
              your institution&apos;s portal.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {PAGE_EDITORS.map((editor) => {
            const Icon = editor.icon;
            return (
              <div
                key={editor.id}
                className="flex flex-col justify-between rounded-3xl border border-border/80 bg-card/90 p-6 shadow-xs transition-all hover:border-amber-500/50 hover:shadow-md"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-amber-500/25 bg-amber-500/10 text-amber-600 dark:text-amber-400">
                      <Icon className="h-5 w-5" />
                    </div>

                    <span className="rounded-full border border-border/70 bg-background/80 px-2.5 py-1 font-mono text-[10px] font-semibold text-muted-foreground">
                      {editor.route}
                    </span>
                  </div>

                  <h3 className="mt-4 text-base font-bold text-foreground sm:text-lg">
                    {editor.title}
                  </h3>

                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                    {editor.description}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-border/60 pt-4">
                  <span className="text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                    {editor.sectionsCount}
                  </span>

                  <Button
                    asChild
                    size="sm"
                    className="rounded-full bg-amber-500 px-4 text-xs font-semibold text-slate-950 hover:bg-amber-400"
                  >
                    <Link href={editor.editorHref}>
                      <span>Open Editor</span>
                      <ArrowUpRight className="ml-1 h-3.5 w-3.5" />
                    </Link>
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ---------------- RECENT INQUIRIES + PORTAL ROLES SPLIT ---------------- */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left 8 Cols: Admissions Inbox Preview */}
        <div className="rounded-3xl border border-border/80 bg-card/90 p-6 shadow-xs lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 pb-4">
            <div>
              <h2 className="text-base font-extrabold text-foreground sm:text-lg">
                Recent Admissions & Contact Inquiries
              </h2>
              <p className="text-xs text-muted-foreground">
                Live feed from /contact form submissions
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              {["All", "New", "Replied"].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setInquiryFilter(tab)}
                  className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition-all ${
                    inquiryFilter === tab
                      ? "bg-amber-500 text-slate-950"
                      : "bg-background/80 text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {filteredInquiries.length === 0 ? (
            <div className="py-12 text-center">
              <Inbox className="mx-auto mb-2.5 h-8 w-8 text-muted-foreground/60" />
              <p className="text-sm font-semibold text-foreground">
                No inquiries in this view
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                New submissions from /contact will appear here automatically.
              </p>
            </div>
          ) : (
            <div className="mt-4 divide-y divide-border/60">
              {filteredInquiries.map((inq, idx) => (
                <div
                  key={inq.id || `inq-row-${idx}`}
                  className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[11px] font-bold text-amber-600 dark:text-amber-400">
                        {inq.refId}
                      </span>
                      <span className="text-sm font-bold text-foreground">
                        {inq.fullName}
                      </span>
                      <span className="rounded-full border border-border/70 bg-background/80 px-2.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                        {inq.department}
                      </span>
                    </div>
                    <p className="mt-1 truncate text-xs text-muted-foreground">
                      {inq.programInterest
                        ? `${inq.programInterest} — ${inq.message}`
                        : inq.message}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleInquiryStatus(inq)}
                      className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold transition-colors ${
                        inq.status === "New"
                          ? "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                          : "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                      }`}
                    >
                      {inq.status === "New" ? (
                        <Clock className="h-3 w-3" />
                      ) : (
                        <CheckCircle2 className="h-3 w-3" />
                      )}
                      <span>{inq.status}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right 4 Cols: Institutional Portals Status */}
        <div className="flex flex-col justify-between rounded-3xl border border-border/80 bg-card/90 p-6 shadow-xs lg:col-span-4">
          <div>
            <h2 className="text-base font-extrabold text-foreground sm:text-lg">
              Institutional Role Portals
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Active authentication & portal directories
            </p>

            <div className="mt-5 space-y-3">
              <div className="flex items-center justify-between rounded-2xl border border-border/70 bg-background/70 p-3.5">
                <div className="flex items-center gap-3">
                  <GraduationCap className="h-5 w-5 text-amber-500" />
                  <div>
                    <p className="text-xs font-bold text-foreground">
                      Student Portal
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      Applicant & Student Accounts
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                  Active
                </span>
              </div>

              <div className="flex items-center justify-between rounded-2xl border border-border/70 bg-background/70 p-3.5">
                <div className="flex items-center gap-3">
                  <Users className="h-5 w-5 text-sky-500" />
                  <div>
                    <p className="text-xs font-bold text-foreground">
                      Faculty Portal
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      Instructors & Advisors
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                  Active
                </span>
              </div>

              <div className="flex items-center justify-between rounded-2xl border border-border/70 bg-background/70 p-3.5">
                <div className="flex items-center gap-3">
                  <ShieldCheck className="h-5 w-5 text-orange-500" />
                  <div>
                    <p className="text-xs font-bold text-foreground">
                      Administrator CMS
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      Full-Access Editors
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-bold text-amber-600 dark:text-amber-400">
                  Admin
                </span>
              </div>
            </div>
          </div>

          <Button
            asChild
            variant="outline"
            className="mt-6 w-full rounded-full text-xs font-semibold hover:border-amber-500/50"
          >
            <Link href="/admin/users">
              <span>Manage Portal Users & Roles</span>
              <ArrowUpRight className="ml-1.5 h-3.5 w-3.5 text-amber-500" />
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
