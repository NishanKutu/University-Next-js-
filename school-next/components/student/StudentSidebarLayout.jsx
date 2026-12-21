"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { useStudentPortal } from "@/lib/useStudentPortal";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { logoutSession } from "@/lib/authSession";
import {
  GraduationCap,
  BookOpen,
  FileText,
  Bell,
  BarChart3,
  ArrowUpRight,
  Menu,
  Award,
  X,
  LogOut,
  Building2,
} from "lucide-react";

const ICON_MAP = {
  BookOpen,
  FileText,
  Bell,
  BarChart3,
  Award,
};

const DEFAULT_STUDENT_NAV_ITEMS = [
  { href: "/student", label: "Faculty & Courses", icon: "BookOpen" },
  {
    href: "/student/assignments",
    label: "Assignments & PDFs",
    icon: "FileText",
  },
  {
    href: "/student/announcements",
    label: "Announcements & Notices",
    icon: "Bell",
  },
  {
    href: "/student/academics",
    label: "Attendance & Grades",
    icon: "BarChart3",
  },
  { href: "/student/board-exams", label: "Board Exam", icon: "Award" },
];

function subscribeStorage(onStoreChange) {
  window.addEventListener("storage", onStoreChange);
  return () => window.removeEventListener("storage", onStoreChange);
}

export default function StudentSidebarLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileNavOpen, setMobileNavOpen] = React.useState(false);
  const { data } = useStudentPortal();

  const cms = data?.portalCms || {};
  const navItems =
    Array.isArray(cms.navItems) && cms.navItems.length > 0
      ? cms.navItems
      : DEFAULT_STUDENT_NAV_ITEMS;

  const currentUserRaw = React.useSyncExternalStore(
    subscribeStorage,
    () => window.localStorage.getItem("institutional_user") || "",
    () => "",
  );

  const currentUser = React.useMemo(() => {
    if (!currentUserRaw) return null;
    try {
      return JSON.parse(currentUserRaw);
    } catch {
      return null;
    }
  }, [currentUserRaw]);

  const handleLogout = async () => {
    await logoutSession();
    router.push("/login?role=student");
    router.refresh();
  };

  const isRouteActive = (href) =>
    href === "/student" ? pathname === "/student" : pathname.startsWith(href);

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between">
      <div>
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between border-b border-border/70 px-5">
          <Link href="/student" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-teal-600 text-slate-950 shadow-sm shadow-emerald-500/25">
              <GraduationCap className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-extrabold tracking-tight text-foreground">
                {cms.brandTitle || "Student"}{" "}
                <span className="text-emerald-500">
                  {cms.brandAccent || "Portal"}
                </span>
              </p>
              <p className="text-[10px] font-medium tracking-wider text-muted-foreground uppercase">
                {cms.brandSubtitle || "Academic Workspace"}
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            aria-label="Close student sidebar"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-border/70 text-muted-foreground lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Faculty & Cohort Badge */}
        <div className="mx-3 mt-4 rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-3">
          <div className="flex items-center gap-2 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
            <Building2 className="h-3.5 w-3.5 shrink-0" />
            <span suppressHydrationWarning className="truncate">
              {currentUser?.department || "School of Computing"}
            </span>
          </div>
          <p
            suppressHydrationWarning
            className="mt-1 pl-5 text-[11px] text-muted-foreground"
          >
            {currentUser?.subRole || "Semester 1"}
            {currentUser?.registrationCode
              ? ` • ${currentUser.registrationCode}`
              : ""}
          </p>
        </div>

        {/* Navigation Links */}
        <nav className="space-y-1.5 px-3 py-5">
          <p className="mb-2 px-3 text-[10px] font-bold tracking-widest text-muted-foreground uppercase">
            {cms.navSectionTitle || "Student Navigation"}
          </p>
          {navItems.map((item) => {
            const Icon = ICON_MAP[item.icon] || BookOpen;
            const active = isRouteActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileNavOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-semibold transition-all",
                  active
                    ? "bg-emerald-500 text-slate-950 shadow-xs"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground",
                )}
              >
                <Icon
                  className={cn(
                    "h-4 w-4 shrink-0",
                    active ? "text-slate-950" : "text-emerald-500",
                  )}
                />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom Student Profile Card */}
      <div className="border-t border-border/70 p-4">
        <div className="rounded-2xl border border-border/80 bg-background/70 p-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
              <GraduationCap className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p
                suppressHydrationWarning
                className="truncate text-xs font-bold text-foreground"
              >
                {currentUser?.name || "Enrolled Student"}
              </p>
              <p
                suppressHydrationWarning
                className="truncate text-[11px] text-muted-foreground"
              >
                {currentUser?.email || "student@institution.edu"}
              </p>
            </div>
          </div>

          <div className="mt-3 flex items-center gap-2">
            <Button
              asChild
              variant="outline"
              size="sm"
              className="h-8 flex-1 rounded-lg text-[11px]"
            >
              <Link href="/">
                <span>{cms.publicSiteLabel || "Public Site"}</span>
                <ArrowUpRight className="ml-1 h-3 w-3" />
              </Link>
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={handleLogout}
              title="Sign out"
              className="h-8 w-8 cursor-pointer rounded-lg text-muted-foreground hover:text-red-500"
            >
              <LogOut className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-border/70 bg-card/80 backdrop-blur-md lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">
          {sidebarContent}
        </div>
      </aside>

      {/* Mobile Slide-Over Sidebar */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            onClick={() => setMobileNavOpen(false)}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
          />
          <aside className="relative z-10 h-full w-64 border-r border-border/80 bg-card shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-border/70 bg-background/85 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open student navigation"
              className="h-9 w-9 lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </Button>
            <p className="text-xs font-semibold text-muted-foreground">
              {cms.headerSubtitle || "Student Academic Dashboard & Coursework"}
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            <Button
              asChild
              size="sm"
              variant="outline"
              className="hidden rounded-full text-xs sm:inline-flex"
            >
              <Link href="/courses" target="_blank">
                <span>{cms.catalogButtonLabel || "Full Course Catalog"}</span>
                <ArrowUpRight className="ml-1.5 h-3.5 w-3.5 text-emerald-500" />
              </Link>
            </Button>
          </div>
        </header>

        <main className="flex-1 px-4 py-8 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
