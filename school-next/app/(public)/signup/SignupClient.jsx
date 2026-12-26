"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  API_BASE_URL,
  ROLE_DESTINATIONS,
  saveAuthSession,
} from "@/lib/authSession";
import { buildSemesterOptions } from "@/lib/courseDuration";
import {
  GraduationCap,
  BookOpen,
  SunMedium,
  User,
  Mail,
  Lock,
  Building2,
  Hash,
  Layers,
  Calendar,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  Loader2,
  UserPlus,
} from "lucide-react";

const SIGNUP_ROLES = [
  {
    id: "student",
    label: "Student Account",
    shortLabel: "Student",
    subtitle:
      "Select your Department, enrolled Programme, Semester, and official Roll No to unlock your coursework portal.",
    icon: GraduationCap,
  },
  {
    id: "faculty",
    label: "Faculty & Staff Account",
    shortLabel: "Faculty",
    subtitle:
      "Select your Department and Faculty ID to manage assignments, attendance, and student evaluations.",
    icon: BookOpen,
  },
];

export default function SignupClient({
  settings = {},
  departments = [],
  programs = [],
  sections = [],
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialRoleParam = String(searchParams.get("role") || "student")
    .trim()
    .toLowerCase();
  const validInitialRole = ["student", "faculty"].includes(initialRoleParam)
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

  const defaultDept = departments[0] || "";
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [department, setDepartment] = React.useState(defaultDept);
  const [programme, setProgramme] = React.useState("");
  const [semester, setSemester] = React.useState("Semester 1");
  const [section, setSection] = React.useState("");
  const [registrationCode, setRegistrationCode] = React.useState("");
  const [designation, setDesignation] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState("");
  const [pendingMsg, setPendingMsg] = React.useState("");

  // Programmes available under the currently chosen Department
  const availablePrograms = React.useMemo(() => {
    if (!department) return programs;
    const filtered = programs.filter(
      (p) => p.department.toLowerCase() === department.toLowerCase(),
    );
    return filtered.length > 0 ? filtered : programs;
  }, [department, programs]);

  const selectedProgramObj = React.useMemo(() => {
    if (programme) {
      const found = availablePrograms.find((p) => p.title === programme);
      if (found) return found;
    }
    return availablePrograms[0] || null;
  }, [programme, availablePrograms]);

  const effectiveProgramme = selectedProgramObj?.title || "";

  // Semesters derived dynamically from Admin's configured durationYears for that specific course!
  const semesterOptions = React.useMemo(() => {
    const years = selectedProgramObj?.durationYears || 4;
    return buildSemesterOptions(years);
  }, [selectedProgramObj]);

  const effectiveSemester = React.useMemo(() => {
    if (semesterOptions.some((opt) => opt.value === semester)) {
      return semester;
    }
    return semesterOptions[0]?.value || "Semester 1";
  }, [semester, semesterOptions]);

  const sectionOptions = React.useMemo(() => {
    const clean = Array.from(
      new Set(
        (Array.isArray(sections) ? sections : [])
          .map((item) => String(item || "").trim())
          .filter(Boolean),
      ),
    );
    return clean.length > 0
      ? clean
      : ["Section A", "Section B", "Section C", "Section D"];
  }, [sections]);

  const accentColor = settings?.theme?.accentColor || "#f59e0b";
  const institutionName = settings?.institutionName || "Academic Portal";
  const logoUrl = settings?.logoUrl || "";
  const activeRole =
    SIGNUP_ROLES.find((r) => r.id === selectedRole) || SIGNUP_ROLES[0];
  const ActiveIcon = activeRole.icon;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setPendingMsg("");

    if (!department.trim()) {
      setErrorMsg("Please select your Department.");
      return;
    }
    if (selectedRole === "student" && !effectiveProgramme) {
      setErrorMsg("Please select an available Programme.");
      return;
    }
    if (selectedRole === "student" && !registrationCode.trim()) {
      setErrorMsg("Student Roll No is required.");
      return;
    }
    if (selectedRole === "student" && !section.trim()) {
      setErrorMsg("Please select your Section.");
      return;
    }
    if (password.length < 6) {
      setErrorMsg("Password must be at least 6 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE_URL}/auth/register`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          password,
          role: selectedRole,
          department: department.trim(),
          programme: selectedRole === "student" ? effectiveProgramme : "",
          semester: selectedRole === "student" ? effectiveSemester : "",
          section: selectedRole === "student" ? section.trim() : "",
          registrationCode: registrationCode.trim(),
          subRole:
            selectedRole === "student"
              ? `${effectiveProgramme} • ${effectiveSemester}`
              : designation.trim(),
        }),
      });

      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.success) {
        throw new Error(json?.message || "Registration failed.");
      }

      // Account is created only after an admin verifies the signup request.
      setPendingMsg(
        json?.message ||
          "Signup request sent. Your account will be created after an admin verifies it.",
      );
      setErrorMsg("");
      setName("");
      setEmail("");
      setPassword("");
      setConfirmPassword("");
      setRegistrationCode("");
      setDesignation("");
    } catch (err) {
      setErrorMsg(err.message || "Unable to complete registration.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="relative flex min-h-[calc(100vh-5rem)] flex-col justify-center overflow-hidden px-4 py-14 sm:px-6 lg:px-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 h-[560px] w-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-15 blur-3xl"
        style={{ backgroundColor: accentColor }}
      />

      <div className="relative z-10 mx-auto w-full max-w-lg space-y-5">
        <div className="flex items-center justify-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-card/80 px-3 py-1 text-[11px] font-semibold text-muted-foreground backdrop-blur-xs">
            <UserPlus className="h-3.5 w-3.5" style={{ color: accentColor }} />
            <span>Academic Portal Registration</span>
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
              Join {institutionName}
            </h1>
            <p className="mt-1 text-xs text-muted-foreground">
              Create your Student or Faculty portal account
            </p>
          </div>

          {/* Role Toggle (Student / Faculty) */}
          <div className="mt-6 grid grid-cols-2 gap-2 rounded-2xl border border-border/80 bg-background/80 p-1.5">
            {SIGNUP_ROLES.map((roleOpt) => {
              const Icon = roleOpt.icon;
              const isActive = selectedRole === roleOpt.id;
              return (
                <button
                  key={roleOpt.id}
                  type="button"
                  onClick={() => {
                    setSelectedRole(roleOpt.id);
                    setErrorMsg("");
                  }}
                  className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition-all ${
                    isActive
                      ? "text-slate-950 shadow-xs"
                      : "text-muted-foreground hover:bg-accent hover:text-foreground"
                  }`}
                  style={
                    isActive ? { backgroundColor: accentColor } : undefined
                  }
                >
                  <Icon className="h-4 w-4" />
                  <span>{roleOpt.shortLabel}</span>
                </button>
              );
            })}
          </div>

          {/* Active Role Info */}
          <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-border/70 bg-background/60 p-3.5">
            <ActiveIcon
              className="mt-0.5 h-4 w-4 shrink-0"
              style={{ color: accentColor }}
            />
            <div>
              <p className="text-xs font-bold text-foreground">
                {activeRole.label}
              </p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
                {activeRole.subtitle}
              </p>
            </div>
          </div>

          {errorMsg && (
            <div className="mt-4 flex items-start gap-2 rounded-2xl border border-destructive/40 bg-destructive/10 px-3.5 py-2.5 text-xs font-medium text-destructive">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {pendingMsg && (
            <div className="mt-4 flex items-start gap-2 rounded-2xl border border-amber-500/40 bg-amber-500/10 px-3.5 py-2.5 text-xs font-medium text-amber-700 dark:text-amber-300">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{pendingMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {/* Name & Email */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-foreground">
                  Full Name *
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="text"
                    required
                    placeholder="e.g. Aarav Sharma"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-xl border border-border/80 bg-background/90 py-2.5 pr-3 pl-10 text-xs text-foreground placeholder:text-muted-foreground/60 focus:border-amber-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-foreground">
                  Institutional Email *
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="email"
                    required
                    placeholder="you@institution.edu"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-border/80 bg-background/90 py-2.5 pr-3 pl-10 text-xs text-foreground placeholder:text-muted-foreground/60 focus:border-amber-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Department & Required Roll No / Faculty ID */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-foreground">
                  Department *
                </label>
                <div className="relative">
                  <Building2 className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  {departments.length > 0 ? (
                    <select
                      required
                      value={department}
                      onChange={(e) => {
                        setDepartment(e.target.value);
                        setProgramme("");
                      }}
                      className="w-full rounded-xl border border-border/80 bg-background/90 py-2.5 pr-3 pl-10 text-xs font-medium text-foreground focus:border-amber-500 focus:outline-none"
                    >
                      {departments.map((dept) => (
                        <option key={dept} value={dept}>
                          {dept}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="text"
                      required
                      placeholder="e.g. Engineering"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      className="w-full rounded-xl border border-border/80 bg-background/90 py-2.5 pr-3 pl-10 text-xs text-foreground placeholder:text-muted-foreground/60 focus:border-amber-500 focus:outline-none"
                    />
                  )}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-foreground">
                  {selectedRole === "student"
                    ? "Student Roll No *"
                    : "Faculty ID *"}
                </label>
                <div className="relative">
                  <Hash className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="text"
                    required
                    placeholder={
                      selectedRole === "student"
                        ? "e.g. 079BCT042"
                        : "e.g. FAC-2026-08"
                    }
                    value={registrationCode}
                    onChange={(e) => setRegistrationCode(e.target.value)}
                    className="w-full rounded-xl border border-border/80 bg-background/90 py-2.5 pr-3 pl-10 text-xs text-foreground placeholder:text-muted-foreground/60 focus:border-amber-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Programme, Semester & Section (Students) OR Designation (Faculty) */}
            {selectedRole === "student" ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-semibold text-foreground">
                    Enrolled Programme *
                  </label>
                  <div className="relative">
                    <Layers className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    {availablePrograms.length > 0 ? (
                      <select
                        required
                        value={effectiveProgramme}
                        onChange={(e) => {
                          setProgramme(e.target.value);
                          setSemester("Semester 1");
                        }}
                        className="w-full rounded-xl border border-border/80 bg-background/90 py-2.5 pr-3 pl-10 text-xs font-medium text-foreground focus:border-amber-500 focus:outline-none"
                      >
                        {availablePrograms.map((prog) => (
                          <option key={prog.id} value={prog.title}>
                            {prog.title} ({prog.durationYears} Yr)
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type="text"
                        required
                        placeholder="No programmes published yet"
                        value={programme}
                        onChange={(e) => setProgramme(e.target.value)}
                        className="w-full rounded-xl border border-border/80 bg-background/90 py-2.5 pr-3 pl-10 text-xs text-foreground placeholder:text-muted-foreground/60 focus:border-amber-500 focus:outline-none"
                      />
                    )}
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-foreground">
                    Current Semester *
                  </label>
                  <div className="relative">
                    <Calendar className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <select
                      required
                      value={effectiveSemester}
                      onChange={(e) => setSemester(e.target.value)}
                      className="w-full rounded-xl border border-border/80 bg-background/90 py-2.5 pr-3 pl-10 text-xs font-medium text-foreground focus:border-amber-500 focus:outline-none"
                    >
                      {semesterOptions.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-foreground">
                    Section *
                  </label>
                  <div className="relative">
                    <Layers className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <select
                      required
                      value={section}
                      onChange={(e) => setSection(e.target.value)}
                      className="w-full rounded-xl border border-border/80 bg-background/90 py-2.5 pr-3 pl-10 text-xs font-medium text-foreground focus:border-amber-500 focus:outline-none"
                    >
                      <option value="">Select Section</option>
                      {sectionOptions.map((sec) => (
                        <option key={sec} value={sec}>
                          {sec}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-foreground">
                  Academic Designation
                </label>
                <input
                  type="text"
                  placeholder="e.g. Associate Professor / Senior Lecturer"
                  value={designation}
                  onChange={(e) => setDesignation(e.target.value)}
                  className="w-full rounded-xl border border-border/80 bg-background/90 px-3.5 py-2.5 text-xs text-foreground placeholder:text-muted-foreground/60 focus:border-amber-500 focus:outline-none"
                />
              </div>
            )}

            {/* Password & Confirm */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-foreground">
                  Password *
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={6}
                    placeholder="Min 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-xl border border-border/80 bg-background/90 py-2.5 pr-9 pl-10 text-xs text-foreground placeholder:text-muted-foreground/60 focus:border-amber-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? (
                      <EyeOff className="h-3.5 w-3.5" />
                    ) : (
                      <Eye className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-foreground">
                  Confirm Password *
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={6}
                    placeholder="Re-enter password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full rounded-xl border border-border/80 bg-background/90 py-2.5 pr-3 pl-10 text-xs text-foreground placeholder:text-muted-foreground/60 focus:border-amber-500 focus:outline-none"
                  />
                </div>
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
                  <span>Creating Account...</span>
                </>
              ) : (
                <>
                  <span>Create {activeRole.shortLabel} Account</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 border-t border-border/70 pt-4 text-center text-xs text-muted-foreground">
            Already have an institutional account?{" "}
            <Link
              href={`/login?role=${selectedRole}`}
              className="font-bold underline hover:opacity-80"
              style={{ color: accentColor }}
            >
              Sign in here
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
