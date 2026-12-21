"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  API_BASE_URL,
  ROLE_DESTINATIONS,
  saveAuthSession,
} from "@/lib/authSession";
import {
  GraduationCap,
  BookOpen,
  LayoutDashboard,
  SunMedium,
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  Loader2,
  ShieldCheck,
} from "lucide-react";

const PORTAL_TABS = [
  {
    id: "student",
    label: "Student Portal",
    shortLabel: "Student",
    subtitle:
      "Access enrolled courses, grades, attendance & scholarship status.",
    placeholderEmail: "student@institution.edu",
    icon: GraduationCap,
  },
  {
    id: "faculty",
    label: "Faculty & Staff",
    shortLabel: "Faculty",
    subtitle:
      "Manage classes, course materials, attendance & student evaluations.",
    placeholderEmail: "faculty@institution.edu",
    icon: BookOpen,
  },
  {
    id: "admin",
    label: "Administrator CMS",
    shortLabel: "Admin",
    subtitle:
      "Manage public website pages, admissions pipeline & global branding.",
    placeholderEmail: "admin@gmail.com",
    icon: LayoutDashboard,
  },
];

export default function LoginClient({ settings = {} }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialRoleParam = String(searchParams.get("role") || "student")
    .trim()
    .toLowerCase();
  const validInitialRole = ["student", "faculty", "admin"].includes(
    initialRoleParam,
  )
    ? initialRoleParam
    : "student";

  const [roleSelection, setRoleSelection] = React.useState({
    fromParam: validInitialRole,
    value: validInitialRole,
  });

  const selectedRole =
    roleSelection.fromParam === validInitialRole
      ? roleSelection.value
      : validInitialRole;

  const setSelectedRole = (nextRole) => {
    setRoleSelection({ fromParam: validInitialRole, value: nextRole });
  };

  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState("");

  const accentColor = settings?.theme?.accentColor || "#f59e0b";
  const institutionName = settings?.institutionName || "Academic Portal";
  const logoUrl = settings?.logoUrl || "";
  const activeTab =
    PORTAL_TABS.find((t) => t.id === selectedRole) || PORTAL_TABS[0];
  const ActiveIcon = activeTab.icon;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSubmitting(true);

    try {
      const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          password,
          expectedRole: selectedRole,
        }),
      });

      const json = await res.json().catch(() => ({}));

      if (!res.ok || !json?.success) {
        throw new Error(json?.message || "Invalid email or password.");
      }

      saveAuthSession({ user: json.user });

      const redirectTarget =
        searchParams.get("redirect") ||
        ROLE_DESTINATIONS[json.user?.role] ||
        "/";
      router.push(redirectTarget);
      router.refresh();
    } catch (err) {
      setErrorMsg(err.message || "Unable to connect to authentication server.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="relative flex min-h-[calc(100vh-5rem)] flex-col justify-center overflow-hidden px-4 py-14 sm:px-6 lg:px-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 h-[540px] w-[540px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-15 blur-3xl"
        style={{ backgroundColor: accentColor }}
      />

      <div className="relative z-10 mx-auto w-full max-w-md space-y-5">
        <div className="flex items-center justify-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-card/80 px-3 py-1 text-[11px] font-semibold text-muted-foreground backdrop-blur-xs">
            <ShieldCheck
              className="h-3.5 w-3.5"
              style={{ color: accentColor }}
            />
            <span>Institutional Single Sign-On</span>
          </span>
        </div>

        <div className="rounded-3xl border border-border/80 bg-card/90 p-6 shadow-xl backdrop-blur-md sm:p-8">
          <div className="flex flex-col items-center text-center">
            {logoUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={logoUrl}
                alt={institutionName}
                className="h-12 w-12 rounded-2xl object-contain"
              />
            ) : (
              <div
                className="flex h-12 w-12 items-center justify-center rounded-2xl text-slate-950 shadow-md"
                style={{ backgroundColor: accentColor }}
              >
                <SunMedium className="h-6 w-6" />
              </div>
            )}

            <h1 className="mt-4 text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
              Sign in to {institutionName}
            </h1>
            <p className="mt-1 text-xs text-muted-foreground">
              Select your institutional role to continue
            </p>
          </div>

          {/* Role Switcher Pills */}
          <div className="mt-6 grid grid-cols-3 gap-1.5 rounded-2xl border border-border/80 bg-background/80 p-1.5">
            {PORTAL_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = selectedRole === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setSelectedRole(tab.id);
                    setErrorMsg("");
                  }}
                  className={`flex cursor-pointer flex-col items-center justify-center gap-1 rounded-xl py-2.5 text-xs font-semibold transition-all ${
                    isActive
                      ? "text-slate-950 shadow-xs"
                      : "text-muted-foreground hover:bg-accent hover:text-foreground"
                  }`}
                  style={
                    isActive ? { backgroundColor: accentColor } : undefined
                  }
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.shortLabel}</span>
                </button>
              );
            })}
          </div>

          {/* Active Role Context Banner */}
          <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-border/70 bg-background/60 p-3.5">
            <ActiveIcon
              className="mt-0.5 h-4 w-4 shrink-0"
              style={{ color: accentColor }}
            />
            <div>
              <p className="text-xs font-bold text-foreground">
                {activeTab.label}
              </p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
                {activeTab.subtitle}
              </p>
            </div>
          </div>

          {errorMsg && (
            <div className="mt-4 flex items-start gap-2 rounded-2xl border border-destructive/40 bg-destructive/10 px-3.5 py-2.5 text-xs font-medium text-destructive">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-foreground">
                Institutional Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="email"
                  required
                  autoComplete="email"
                  placeholder={activeTab.placeholderEmail}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-border/80 bg-background/90 py-2.5 pr-3.5 pl-10 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-foreground">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-border/80 bg-background/90 py-2.5 pr-10 pl-10 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full py-2.5 text-sm font-bold text-slate-950 shadow-md transition hover:opacity-90 disabled:opacity-60"
              style={{ backgroundColor: accentColor }}
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <span>Sign in to {activeTab.shortLabel} Portal</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          {/* Sign Up Link */}
          <div className="mt-6 border-t border-border/70 pt-4 text-center text-xs text-muted-foreground">
            {selectedRole === "admin" ? (
              <p className="text-[11px]">
                Administrator credentials are provisioned by Super Admins.{" "}
                <Link
                  href="/contact"
                  className="font-semibold text-foreground underline"
                >
                  Request IT Support
                </Link>
              </p>
            ) : (
              <p>
                New {activeTab.shortLabel.toLowerCase()} member?{" "}
                <Link
                  href={`/signup?role=${selectedRole}`}
                  className="font-bold underline hover:opacity-80"
                  style={{ color: accentColor }}
                >
                  Create a {activeTab.shortLabel} Account
                </Link>
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
