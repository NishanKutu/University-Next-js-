"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { buttonVariants, Button } from "@/components/ui/button";
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuList,
} from "@/components/ui/navigation-menu";
import { Separator } from "@/components/ui/separator";
import {
  BellIcon,
  BookOpenIcon,
  SlashIcon,
  ChevronsUpDownIcon,
  CheckIcon,
  GraduationCap,
  LayoutDashboard,
  SunMedium,
  Menu,
  X,
  Search as SearchIcon,
  User,
  LogOut,
  ArrowUpRight,
  Compass,
} from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ThemeToggle } from "./ThemeToggle";

const DEFAULT_NAV_ITEMS = [
  { href: "/", label: "Overview" },
  { href: "/scholarship-programs", label: "Scholarships" },
  { href: "/events", label: "Events & News" },
  { href: "/contact", label: "Contact" },
  { href: "/courses", label: "Courses" },
];

const emptySubscribe = () => () => {};
function useIsMac() {
  return React.useSyncExternalStore(
    emptySubscribe,
    () =>
      typeof navigator !== "undefined" &&
      /MAC/i.test(navigator.userAgent || navigator.platform || ""),
    () => false,
  );
}

function splitInstitutionName(fullName = "Academic Portal") {
  const parts = String(fullName || "Academic Portal")
    .trim()
    .split(/\s+/);
  if (parts.length <= 1) {
    return { primary: parts[0] || "Academic", highlight: "" };
  }
  const highlight = parts.pop();
  return { primary: parts.join(" "), highlight };
}

// ---------------------- Quick Search (⌘K / Ctrl+K) ----------------------
export function Search({ className, navItems = DEFAULT_NAV_ITEMS }) {
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [selectedIndex, setSelectedIndex] = React.useState(0);
  const inputRef = React.useRef(null);
  const isMac = useIsMac();
  const router = useRouter();

  const allEntries = React.useMemo(() => {
    const pages = navItems.map((item) => ({
      id: `page-${item.href}`,
      label: item.label,
      href: item.href,
      group: "Pages",
      keywords: `${item.label} ${item.href} page`,
      icon: Compass,
    }));

    const portals = [
      {
        id: "portal-student",
        label: "Student Portal",
        href: "/login?role=student",
        group: "Portals",
        keywords: "student login portal dashboard",
        icon: GraduationCap,
      },
      {
        id: "portal-faculty",
        label: "Faculty Portal",
        href: "/login?role=faculty",
        group: "Portals",
        keywords: "faculty teacher login portal dashboard",
        icon: BookOpenIcon,
      },
      {
        id: "portal-admin",
        label: "Administrator CMS",
        href: "/login?role=admin",
        group: "Portals",
        keywords: "admin administrator cms login dashboard",
        icon: LayoutDashboard,
      },
    ];

    return [...pages, ...portals];
  }, [navItems]);

  const filteredEntries = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allEntries;
    return allEntries.filter(
      (entry) =>
        entry.label.toLowerCase().includes(q) ||
        entry.keywords.toLowerCase().includes(q),
    );
  }, [allEntries, query]);

  const safeSelectedIndex =
    filteredEntries.length === 0
      ? 0
      : Math.min(selectedIndex, filteredEntries.length - 1);

  const openModal = React.useCallback(() => {
    setQuery("");
    setSelectedIndex(0);
    setOpen(true);
  }, []);

  const closeModal = React.useCallback(() => {
    setOpen(false);
  }, []);

  const handleSelect = React.useCallback(
    (href) => {
      setOpen(false);
      setQuery("");
      router.push(href);
    },
    [router],
  );

  // Global ⌘K / Ctrl+K shortcut
  React.useEffect(() => {
    const down = (e) => {
      if (e.key?.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((prev) => {
          if (!prev) {
            setQuery("");
            setSelectedIndex(0);
          }
          return !prev;
        });
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  // Focus input and lock scroll when modal opens
  React.useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const timer = requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
    return () => {
      document.body.style.overflow = prevOverflow;
      cancelAnimationFrame(timer);
    };
  }, [open]);

  const handleInputKeyDown = (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      closeModal();
      return;
    }
    if (filteredEntries.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % filteredEntries.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex(
        (prev) => (prev - 1 + filteredEntries.length) % filteredEntries.length,
      );
    } else if (e.key === "Enter") {
      e.preventDefault();
      const chosen = filteredEntries[safeSelectedIndex];
      if (chosen) handleSelect(chosen.href);
    }
  };

  const pageResults = filteredEntries.filter((e) => e.group === "Pages");
  const portalResults = filteredEntries.filter((e) => e.group === "Portals");

  return (
    <>
      <Button
        type="button"
        variant="secondary"
        onClick={openModal}
        className={cn(
          "bg-secondary/80 text-muted-foreground hover:text-foreground dark:bg-card relative h-8 w-full cursor-pointer justify-start pl-2.5 font-normal shadow-none sm:pr-12 md:w-44 lg:w-56 xl:w-64",
          className,
        )}
      >
        <SearchIcon className="mr-2 h-3.5 w-3.5 shrink-0" />
        <span>Search portal...</span>

        <div className="absolute top-1.5 right-1.5 hidden gap-1 sm:flex">
          <CommandMenuKbd>{isMac ? "⌘" : "Ctrl"}</CommandMenuKbd>
          <CommandMenuKbd className="h-5 w-5">K</CommandMenuKbd>
        </div>
      </Button>

      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Search portal"
            className="fixed inset-0 z-[100] flex items-start justify-center px-4 pt-20 sm:pt-28"
          >
            {/* Dimmed Backdrop */}
            <div
              onClick={closeModal}
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            />

            {/* Search Dialog Card */}
            <div className="relative z-10 w-full max-w-lg overflow-hidden rounded-2xl border border-border bg-popover text-popover-foreground shadow-2xl">
              {/* Input Header */}
              <div className="flex items-center border-b border-border px-3.5">
                <SearchIcon className="mr-2.5 h-4 w-4 shrink-0 text-muted-foreground" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setSelectedIndex(0);
                  }}
                  onKeyDown={handleInputKeyDown}
                  placeholder="Search programs, scholarships, events..."
                  className="h-12 w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      setSelectedIndex(0);
                      inputRef.current?.focus();
                    }}
                    aria-label="Clear search"
                    className="mr-1.5 rounded-md p-1 text-muted-foreground hover:text-foreground"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded border border-border bg-muted/60 px-1.5 py-0.5 font-sans text-[10px] font-medium text-muted-foreground hover:text-foreground"
                >
                  ESC
                </button>
              </div>

              {/* Results List */}
              <div className="max-h-80 overflow-y-auto p-2">
                {filteredEntries.length === 0 ? (
                  <div className="py-10 text-center text-sm text-muted-foreground">
                    No matching pages or portals found.
                  </div>
                ) : (
                  <>
                    {pageResults.length > 0 && (
                      <div className="mb-1">
                        <p className="px-2.5 py-1.5 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                          Pages
                        </p>
                        <div className="space-y-0.5">
                          {pageResults.map((item) => {
                            const flatIdx = filteredEntries.findIndex(
                              (e) => e.id === item.id,
                            );
                            const isSelected = flatIdx === safeSelectedIndex;
                            const Icon = item.icon;
                            return (
                              <button
                                key={item.id}
                                type="button"
                                onMouseEnter={() => setSelectedIndex(flatIdx)}
                                onClick={() => handleSelect(item.href)}
                                className={cn(
                                  "flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm transition-colors",
                                  isSelected
                                    ? "bg-accent text-accent-foreground font-medium"
                                    : "text-foreground hover:bg-accent/60",
                                )}
                              >
                                <span className="flex items-center gap-2.5">
                                  <Icon className="h-4 w-4 text-amber-500" />
                                  <span>{item.label}</span>
                                </span>
                                <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground" />
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {pageResults.length > 0 && portalResults.length > 0 && (
                      <div className="my-1.5 h-px bg-border" />
                    )}

                    {portalResults.length > 0 && (
                      <div>
                        <p className="px-2.5 py-1.5 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                          Portals
                        </p>
                        <div className="space-y-0.5">
                          {portalResults.map((item) => {
                            const flatIdx = filteredEntries.findIndex(
                              (e) => e.id === item.id,
                            );
                            const isSelected = flatIdx === safeSelectedIndex;
                            const Icon = item.icon;
                            return (
                              <button
                                key={item.id}
                                type="button"
                                onMouseEnter={() => setSelectedIndex(flatIdx)}
                                onClick={() => handleSelect(item.href)}
                                className={cn(
                                  "flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm transition-colors",
                                  isSelected
                                    ? "bg-accent text-accent-foreground font-medium"
                                    : "text-foreground hover:bg-accent/60",
                                )}
                              >
                                <span className="flex items-center gap-2.5">
                                  <Icon className="h-4 w-4 text-amber-500" />
                                  <span>{item.label}</span>
                                </span>
                                <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground" />
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}

function CommandMenuKbd({ className, ...props }) {
  return (
    <kbd
      className={cn(
        "bg-background text-muted-foreground pointer-events-none flex h-5 items-center justify-center gap-1 rounded border px-1 font-sans text-[0.7rem] font-medium select-none",
        className,
      )}
      {...props}
    />
  );
}

// ---------------------- Campus / School Switcher ----------------------
export function CampusSwitcher({
  institutionShortName = "Main",
  accentColor = "#f59e0b",
}) {
  const campuses = React.useMemo(() => {
    const code =
      String(institutionShortName || "MC")
        .replace(/[^a-zA-Z]/g, "")
        .slice(0, 2)
        .toUpperCase() || "MC";
    return [
      { id: "main", name: `${institutionShortName} Main Campus`, code },
      { id: "computing", name: "School of Computing & IT", code: "IT" },
      { id: "engineering", name: "Faculty of Applied Sciences", code: "AS" },
    ];
  }, [institutionShortName]);

  const [selectedId, setSelectedId] = React.useState("main");
  const [open, setOpen] = React.useState(false);
  const [filter, setFilter] = React.useState("");

  const selected = campuses.find((c) => c.id === selectedId) || campuses[0];
  const filteredCampuses = campuses.filter((c) =>
    c.name.toLowerCase().includes(filter.trim().toLowerCase()),
  );

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setFilter("");
      }}
    >
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          role="combobox"
          aria-expanded={open}
          className="dark:hover:bg-accent flex max-w-[175px] cursor-pointer items-center justify-start gap-2 px-2 sm:max-w-[220px]"
        >
          <span
            className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-slate-950"
            style={{ backgroundColor: accentColor }}
          >
            {selected.code}
          </span>
          <p className="truncate text-sm font-medium">{selected.name}</p>
          <ChevronsUpDownIcon className="h-4 w-4 shrink-0 opacity-60" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-64 p-1.5" align="start">
        <div className="mb-1.5 flex items-center border-b border-border px-2 pb-1.5">
          <SearchIcon className="mr-2 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
          <input
            type="text"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Select campus or faculty..."
            className="h-7 w-full bg-transparent text-xs text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
        </div>
        <div className="space-y-0.5">
          {filteredCampuses.length === 0 ? (
            <p className="py-4 text-center text-xs text-muted-foreground">
              No campus found.
            </p>
          ) : (
            filteredCampuses.map((campus) => (
              <button
                key={campus.id}
                type="button"
                onClick={() => {
                  setSelectedId(campus.id);
                  setOpen(false);
                  setFilter("");
                }}
                className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-left text-xs transition-colors hover:bg-accent"
              >
                <span
                  className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold"
                  style={{
                    backgroundColor: `${accentColor}28`,
                    color: accentColor,
                  }}
                >
                  {campus.code}
                </span>
                <span className="flex-1 truncate font-medium">
                  {campus.name}
                </span>
                <CheckIcon
                  className={cn(
                    "ml-auto h-3.5 w-3.5",
                    selected.id === campus.id ? "opacity-100" : "opacity-0",
                  )}
                  style={{ color: accentColor }}
                  aria-hidden
                />
              </button>
            ))
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}

// ---------------------- Role-Based Profile & Auth Dropdown ----------------------
function PortalDropdown({
  align = "end",
  sizeClass = "h-8 w-8",
  user = null,
  onLogout,
  accentColor = "#f59e0b",
}) {
  const dashboardMap = {
    student: { label: "Student Dashboard", href: "/student" },
    faculty: { label: "Faculty Dashboard", href: "/faculty" },
    admin: { label: "Admin CMS Dashboard", href: "/admin" },
  };

  const activeDashboard = user?.role ? dashboardMap[user.role] : null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className={cn(
            "focus:ring-ring flex cursor-pointer items-center justify-center rounded-full border border-border bg-card/80 text-muted-foreground transition hover:text-foreground focus:ring-2 focus:ring-offset-2 focus:outline-none",
            sizeClass,
          )}
          aria-label="Account and portal login"
        >
          {user ? (
            <Avatar className="h-full w-full">
              <AvatarImage src={user.avatarUrl || ""} alt={user.name} />
              <AvatarFallback
                className="text-xs font-bold"
                style={{
                  backgroundColor: `${accentColor}25`,
                  color: accentColor,
                }}
              >
                {user.name?.slice(0, 2).toUpperCase() || "U"}
              </AvatarFallback>
            </Avatar>
          ) : (
            <User className="h-4 w-4" />
          )}
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align={align} className="w-60">
        {user ? (
          <>
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-1">
                <p className="text-sm leading-none font-medium">{user.name}</p>
                <p className="text-muted-foreground text-xs leading-none capitalize">
                  {user.role} • {user.email}
                </p>
              </div>
            </DropdownMenuLabel>

            <DropdownMenuSeparator />

            {activeDashboard && (
              <DropdownMenuItem asChild>
                <Link
                  href={activeDashboard.href}
                  className="flex cursor-pointer items-center font-medium"
                  style={{ color: accentColor }}
                >
                  <LayoutDashboard className="mr-2 h-4 w-4" />
                  <span>{activeDashboard.label}</span>
                </Link>
              </DropdownMenuItem>
            )}

            <DropdownMenuSeparator />

            <DropdownMenuItem
              onClick={onLogout}
              className="flex cursor-pointer items-center text-red-500 focus:text-red-500"
            >
              <LogOut className="mr-2 h-4 w-4" />
              <span>Log out</span>
            </DropdownMenuItem>
          </>
        ) : (
          <>
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-1">
                <p className="text-sm leading-none font-medium">
                  Institutional Portals
                </p>
                <p className="text-muted-foreground text-xs leading-none">
                  Sign in as Student, Faculty, or Admin
                </p>
              </div>
            </DropdownMenuLabel>

            <DropdownMenuSeparator />

            <DropdownMenuGroup>
              <DropdownMenuItem asChild>
                <Link
                  href="/login?role=student"
                  className="flex cursor-pointer items-center"
                >
                  <GraduationCap
                    className="mr-2 h-4 w-4"
                    style={{ color: accentColor }}
                  />
                  <span>Student Login</span>
                </Link>
              </DropdownMenuItem>

              <DropdownMenuItem asChild>
                <Link
                  href="/login?role=faculty"
                  className="flex cursor-pointer items-center"
                >
                  <BookOpenIcon
                    className="mr-2 h-4 w-4"
                    style={{ color: accentColor }}
                  />
                  <span>Faculty Login</span>
                </Link>
              </DropdownMenuItem>

              <DropdownMenuItem asChild>
                <Link
                  href="/login?role=admin"
                  className="flex cursor-pointer items-center"
                >
                  <LayoutDashboard
                    className="mr-2 h-4 w-4"
                    style={{ color: accentColor }}
                  />
                  <span>Administrator Login</span>
                </Link>
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

const FULL_HERO_ROUTES = ["/events", "/scholarship-programs", "/courses"];

// ---------------------- Main Navbar ----------------------
export function Navbar({ settings = {} }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const isFullHeroLanding = FULL_HERO_ROUTES.includes(pathname);
  const [hasScrolled, setHasScrolled] = React.useState(false);

  const institutionName = settings?.institutionName || "Academic Portal";
  const shortName = settings?.shortName || "Portal";
  const logoUrl = settings?.logoUrl || "";
  const accentColor = settings?.theme?.accentColor || "#f59e0b";

  const navItems =
    Array.isArray(settings?.navigationLinks) &&
    settings.navigationLinks.length > 0
      ? settings.navigationLinks
      : DEFAULT_NAV_ITEMS;

  const { primary: brandPrimary, highlight: brandHighlight } =
    splitInstitutionName(institutionName);

  React.useEffect(() => {
    if (!isFullHeroLanding) return;

    const handleScroll = () => {
      setHasScrolled(window.scrollY > 24);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isFullHeroLanding]);

  const showNavbar = !isFullHeroLanding || hasScrolled;

  return (
    <header
      className={`inset-x-0 top-0 z-50 border-b border-border/70 bg-background/80 backdrop-blur-md transition-all duration-300 ease-out ${
        isFullHeroLanding
          ? showNavbar
            ? "fixed translate-y-0 opacity-100 shadow-sm"
            : "pointer-events-none fixed -translate-y-full opacity-0"
          : "sticky translate-y-0 opacity-100"
      }`}
    >
      {/* Top Bar */}
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Left: Brand Logo + Slash + Campus Switcher */}
        <div className="flex flex-1 items-center justify-start gap-2">
          <Link
            href="/"
            className="flex items-center gap-2 rounded-lg py-1 pr-1 transition hover:opacity-90"
          >
            {logoUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={logoUrl}
                alt={institutionName}
                className="h-7 w-7 rounded-full object-contain"
              />
            ) : (
              <div
                className="flex h-7 w-7 items-center justify-center rounded-full text-slate-950 shadow-sm"
                style={{ backgroundColor: accentColor }}
              >
                <SunMedium className="h-4 w-4" />
              </div>
            )}
            <span className="hidden text-sm font-bold tracking-tight sm:inline-block">
              {brandPrimary}{" "}
              {brandHighlight && (
                <span style={{ color: accentColor }}>{brandHighlight}</span>
              )}
            </span>
          </Link>

          <SlashIcon className="text-muted-foreground/60 hidden h-4 w-4 -rotate-[20deg] md:flex" />

          <CampusSwitcher
            institutionShortName={shortName}
            accentColor={accentColor}
          />
        </div>

        {/* Right: Search + Quick Actions + Theme + Profile/Auth */}
        <div className="flex items-center justify-end gap-2.5 md:flex-1 md:gap-3">
          <Search className="hidden md:flex" navItems={navItems} />

          <Separator
            orientation="vertical"
            className="hidden data-[orientation=vertical]:h-5 md:flex"
          />

          <div className="hidden items-center gap-1.5 sm:flex">
            <Link
              href="/events"
              title="Campus Announcements & Events"
              className={cn(
                buttonVariants({ variant: "outline", size: "icon" }),
                "flex h-8 w-8 items-center justify-center rounded-full",
              )}
            >
              <BellIcon className="h-4 w-4" />
            </Link>

            <Link
              href="/scholarship-programs"
              title="Academic & Scholarship Catalog"
              className={cn(
                buttonVariants({ variant: "outline", size: "icon" }),
                "flex h-8 w-8 items-center justify-center rounded-full",
              )}
            >
              <BookOpenIcon className="h-4 w-4" />
            </Link>
          </div>

          <ThemeToggle />

          <Separator
            orientation="vertical"
            className="hidden data-[orientation=vertical]:h-5 sm:flex"
          />

          <PortalDropdown
            align="end"
            sizeClass="h-8 w-8"
            accentColor={accentColor}
          />

          {/* Mobile Hamburger Toggle */}
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Toggle navigation menu"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="h-8 w-8 md:hidden"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </Button>
        </div>
      </div>

      {/* Bottom Bar: Desktop Horizontal Tabs */}
      <div className="mx-auto hidden max-w-7xl items-center justify-between px-4 pb-1.5 sm:px-6 md:flex lg:px-8">
        <NavigationMenu>
          <NavigationMenuList className="gap-1">
            {navItems.map((link) => {
              const isActive =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <NavigationMenuItem key={link.href} asChild>
                  <Link
                    href={link.href}
                    data-active={isActive}
                    className={cn(
                      "relative flex flex-col gap-1 rounded-md px-3 py-1.5 text-sm font-medium transition-all outline-none",
                      isActive
                        ? "text-foreground"
                        : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                    )}
                  >
                    <span>{link.label}</span>
                    {isActive && (
                      <span
                        className="absolute inset-x-2 -bottom-1.5 h-0.5 rounded-full"
                        style={{ backgroundColor: accentColor }}
                      />
                    )}
                  </Link>
                </NavigationMenuItem>
              );
            })}
          </NavigationMenuList>
        </NavigationMenu>

        <Link
          href="/contact"
          className="rounded-full px-3.5 py-1 text-xs font-semibold text-slate-950 shadow-xs transition hover:opacity-90"
          style={{ backgroundColor: accentColor }}
        >
          Apply Now
        </Link>
      </div>

      {/* Mobile Dropdown Panel */}
      {mobileOpen && (
        <div className="space-y-3 border-t border-border/70 bg-background/95 px-4 py-4 backdrop-blur-md md:hidden">
          <Search className="w-full" navItems={navItems} />
          <nav className="flex flex-col space-y-1">
            {navItems.map((link) => {
              const isActive =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    isActive
                      ? "font-semibold"
                      : "text-muted-foreground hover:bg-accent hover:text-foreground",
                  )}
                  style={
                    isActive
                      ? {
                          backgroundColor: `${accentColor}20`,
                          color: accentColor,
                        }
                      : undefined
                  }
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}

export default Navbar;
