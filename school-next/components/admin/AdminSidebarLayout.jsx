"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { clearAuthSession, getStoredToken } from "@/lib/authSession";
import {
  LayoutDashboard,
  Home,
  BookOpen,
  Award,
  CalendarDays,
  MapPin,
  Inbox,
  GraduationCap,
  Users,
  Settings,
  SunMedium,
  ArrowUpRight,
  Menu,
  X,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import { ThemeToggle } from "@/components/shared/ThemeToggle";

const RAW_API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
const API_BASE_URL = RAW_API_BASE.endsWith("/api")
  ? RAW_API_BASE
  : `${RAW_API_BASE}/api`;

const ADMIN_NAV_GROUPS = [
  {
    title: "Command Center",
    items: [
      { href: "/admin", label: "Dashboard Overview", icon: LayoutDashboard },
      { href: "/admin/inquiries", label: "Admissions Inbox", icon: Inbox },
    ],
  },
  {
    title: "Page & Content Editors",
    items: [
      { href: "/admin/home", label: "Homepage Editor", icon: Home },
      { href: "/admin/courses", label: "Courses & Curriculum", icon: BookOpen },
      {
        href: "/admin/scholarships",
        label: "Scholarships Editor",
        icon: Award,
      },
      {
        href: "/admin/events",
        label: "Events & News Vortex",
        icon: CalendarDays,
      },
      { href: "/admin/contact", label: "Contact & Campus Map", icon: MapPin },
    ],
  },
  {
    title: "Portals",
    items: [
      {
        href: "/admin/student-portal",
        label: "Student Portal",
        icon: GraduationCap,
      },
      { href: "/admin/faculty-portal", label: "Faculty Portal", icon: Users },
    ],
  },
  {
    title: "System",
    items: [
      { href: "/admin/users", label: "Roles & Accounts", icon: Users },
      {
        href: "/admin/settings",
        label: "Global Branding & SEO",
        icon: Settings,
      },
    ],
  },
];

function subscribeStorage(onStoreChange) {
  window.addEventListener("storage", onStoreChange);
  return () => window.removeEventListener("storage", onStoreChange);
}

export default function AdminSidebarLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileNavOpen, setMobileNavOpen] = React.useState(false);
  const [unreadCount, setUnreadCount] = React.useState(0);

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

  const handleLogout = () => {
    clearAuthSession();
    router.push("/login?role=admin");
    router.refresh();
  };

  React.useEffect(() => {
    let active = true;

    async function syncUnreadCount() {
      try {
        const token = getStoredToken();
        const res = await fetch(`${API_BASE_URL}/contact`, {
          cache: "no-store",
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (!res.ok) return;
        const json = await res.json();
        const list = Array.isArray(json?.data)
          ? json.data
          : Array.isArray(json)
            ? json
            : [];
        const unread = list.filter(
          (item) => (item?.status || "New").toLowerCase() === "new",
        ).length;
        if (active) {
          setUnreadCount(unread);
        }
      } catch {
        // Keep last known count on transient network error
      }
    }

    syncUnreadCount();
    const interval = setInterval(syncUnreadCount, 5000);
    window.addEventListener("focus", syncUnreadCount);
    window.addEventListener("inquiries:updated", syncUnreadCount);

    return () => {
      active = false;
      clearInterval(interval);
      window.removeEventListener("focus", syncUnreadCount);
      window.removeEventListener("inquiries:updated", syncUnreadCount);
    };
  }, [pathname]);

  const isRouteActive = (href) =>
    href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between">
      <div>
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between border-b border-border/70 px-5">
          <Link href="/admin" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-orange-600 text-slate-950 shadow-sm shadow-amber-500/25">
              <SunMedium className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-extrabold tracking-tight text-foreground">
                Academic <span className="text-amber-500">CMS</span>
              </p>
              <p className="text-[10px] font-medium tracking-wider text-muted-foreground uppercase">
                Admin Control Plane
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            aria-label="Close admin sidebar"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-border/70 text-muted-foreground lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation Groups */}
        <nav className="space-y-6 px-3 py-5">
          {ADMIN_NAV_GROUPS.map((group) => (
            <div key={group.title}>
              <p className="mb-2 px-3 text-[10px] font-bold tracking-widest text-muted-foreground uppercase">
                {group.title}
              </p>
              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = isRouteActive(item.href);
                  const isInbox = item.href === "/admin/inquiries";
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileNavOpen(false)}
                      className={cn(
                        "flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition-all",
                        active
                          ? "bg-amber-500 text-slate-950 shadow-xs"
                          : "text-muted-foreground hover:bg-accent hover:text-foreground",
                      )}
                    >
                      <span className="flex min-w-0 items-center gap-3">
                        <Icon
                          className={cn(
                            "h-4 w-4 shrink-0",
                            active ? "text-slate-950" : "text-amber-500",
                          )}
                        />
                        <span className="truncate">{item.label}</span>
                      </span>

                      {isInbox && unreadCount > 0 && (
                        <span
                          className={cn(
                            "inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full px-1.5 font-mono text-[11px] font-extrabold",
                            active
                              ? "bg-slate-950 text-amber-400"
                              : "bg-amber-500 text-slate-950",
                          )}
                        >
                          {unreadCount}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>

      {/* Bottom Admin Profile Card */}
      <div className="border-t border-border/70 p-4">
        <div className="rounded-2xl border border-border/80 bg-background/70 p-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p
                suppressHydrationWarning
                className="truncate text-xs font-bold text-foreground"
              >
                {currentUser?.name || "System Administrator"}
              </p>
              <p
                suppressHydrationWarning
                className="truncate text-[11px] text-muted-foreground"
              >
                {currentUser?.email || "admin@gmail.com"}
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
                <span>Live Site</span>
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
        {/* Top Utility Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-border/70 bg-background/85 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open admin navigation"
              className="h-9 w-9 lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </Button>
            <div>
              <p className="text-xs font-semibold text-muted-foreground">
                Institutional Content & Portal Management
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="hidden items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold text-emerald-600 sm:inline-flex dark:text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              <span>CMS Schema Synced</span>
            </span>

            <ThemeToggle />

            <Button
              asChild
              size="sm"
              variant="outline"
              className="hidden rounded-full text-xs sm:inline-flex"
            >
              <Link href="/" target="_blank">
                <span>View Public Portal</span>
                <ArrowUpRight className="ml-1.5 h-3.5 w-3.5 text-amber-500" />
              </Link>
            </Button>
          </div>
        </header>

        <main className="flex-1 px-4 py-8 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
