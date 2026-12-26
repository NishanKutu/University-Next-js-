"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { API_BASE_URL, getStoredUser } from "@/lib/authSession";
import { buildSemesterOptions } from "@/lib/courseDuration";
import {
  Users,
  UserPlus,
  Search,
  Crown,
  ShieldCheck,
  BookOpen,
  GraduationCap,
  CheckCircle2,
  XCircle,
  Trash2,
  KeyRound,
  Pencil,
  Loader2,
  AlertCircle,
  Plus,
  X,
  Layers,
} from "lucide-react";

const ROLE_META = {
  "Super Admin": {
    label: "Super Admin",
    badgeCls:
      "border-purple-500/40 bg-purple-500/15 text-purple-700 dark:text-purple-300",
    icon: Crown,
    codeLabel: "Super Admin ID",
    codePlaceholder: "e.g. SUP-001",
    designationLabel: "Administrative Title",
    designationPlaceholder: "e.g. Institutional Super Admin",
  },
  admin: {
    label: "Administrator",
    badgeCls:
      "border-amber-500/40 bg-amber-500/15 text-amber-700 dark:text-amber-300",
    icon: ShieldCheck,
    codeLabel: "Admin Staff ID",
    codePlaceholder: "e.g. ADM-001",
    designationLabel: "Administrative Office / Title",
    designationPlaceholder: "e.g. Academic Registrar / Exam Controller",
  },
  faculty: {
    label: "Faculty / Staff",
    badgeCls: "border-sky-500/40 bg-sky-500/15 text-sky-700 dark:text-sky-300",
    icon: BookOpen,
    codeLabel: "Faculty ID *",
    codePlaceholder: "e.g. FAC-2026-08",
    designationLabel: "Academic Designation",
    designationPlaceholder: "e.g. Associate Professor / Senior Lecturer",
  },
  student: {
    label: "Student",
    badgeCls:
      "border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
    icon: GraduationCap,
    codeLabel: "Student Roll No *",
    codePlaceholder: "e.g. 079BCT042",
    designationLabel: "Academic Designation",
    designationPlaceholder: "",
  },
};

function subscribeStorage(onStoreChange) {
  window.addEventListener("storage", onStoreChange);
  return () => window.removeEventListener("storage", onStoreChange);
}

function getEffectiveRole(user) {
  return user?.rawRole === "Super Admin" || user?.role === "Super Admin"
    ? "Super Admin"
    : user?.role || "admin";
}

export default function UsersManagerClient({
  departments = [],
  programs = [],
  initialSections = ["Section A", "Section B", "Section C", "Section D"],
}) {
  const defaultDept = departments[0] || "";

  const [sections, setSections] = React.useState(() =>
    Array.isArray(initialSections) && initialSections.length > 0
      ? initialSections
      : ["Section A", "Section B", "Section C", "Section D"],
  );
  const [newSectionName, setNewSectionName] = React.useState("");
  const [savingSections, setSavingSections] = React.useState(false);

  const [users, setUsers] = React.useState([]);
  const [pendingSignups, setPendingSignups] = React.useState([]);
  const [reviewingId, setReviewingId] = React.useState("");
  const [loading, setLoading] = React.useState(true);
  const [roleFilter, setRoleFilter] = React.useState("all");
  const [searchQuery, setSearchQuery] = React.useState("");

  // Create form states
  const [role, setRole] = React.useState("student");
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [department, setDepartment] = React.useState(defaultDept);
  const [programme, setProgramme] = React.useState("");
  const [semester, setSemester] = React.useState("Semester 1");
  const [section, setSection] = React.useState("");
  const [registrationCode, setRegistrationCode] = React.useState("");
  const [designation, setDesignation] = React.useState("");
  const [creating, setCreating] = React.useState(false);

  // Edit existing user academic/identity drawer state
  const [editTarget, setEditTarget] = React.useState(null);
  const [editForm, setEditForm] = React.useState({
    name: "",
    department: "",
    programme: "",
    semester: "Semester 1",
    section: "",
    registrationCode: "",
    subRole: "",
  });
  const [savingEdit, setSavingEdit] = React.useState(false);

  // Password reset drawer state
  const [resetTarget, setResetTarget] = React.useState(null);
  const [newPassword, setNewPassword] = React.useState("");

  const [banner, setBanner] = React.useState({ type: "", text: "" });

  const currentUserRaw = React.useSyncExternalStore(
    subscribeStorage,
    () => window.localStorage.getItem("institutional_user") || "",
    () => "",
  );

  const currentUser = React.useMemo(() => {
    if (!currentUserRaw) return getStoredUser();
    try {
      return JSON.parse(currentUserRaw);
    } catch {
      return getStoredUser();
    }
  }, [currentUserRaw]);

  const currentUserId =
    currentUser?.id || currentUser?._id
      ? String(currentUser.id || currentUser._id)
      : "";
  const amISuperAdmin =
    currentUser?.rawRole === "Super Admin" ||
    currentUser?.role === "Super Admin" ||
    currentUser?.isSuperAdmin === true;

  // Create form dependent dropdowns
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

  // Edit drawer dependent dropdowns
  const editAvailablePrograms = React.useMemo(() => {
    if (!editForm.department) return programs;
    const filtered = programs.filter(
      (p) => p.department.toLowerCase() === editForm.department.toLowerCase(),
    );
    return filtered.length > 0 ? filtered : programs;
  }, [editForm.department, programs]);

  const editSelectedProgramObj = React.useMemo(() => {
    if (editForm.programme) {
      const found = editAvailablePrograms.find(
        (p) => p.title === editForm.programme,
      );
      if (found) return found;
    }
    return editAvailablePrograms[0] || null;
  }, [editForm.programme, editAvailablePrograms]);

  const editEffectiveProgramme =
    editSelectedProgramObj?.title || editForm.programme || "";

  const editSemesterOptions = React.useMemo(() => {
    const years = editSelectedProgramObj?.durationYears || 4;
    return buildSemesterOptions(years);
  }, [editSelectedProgramObj]);

  const editEffectiveSemester = React.useMemo(() => {
    if (editSemesterOptions.some((opt) => opt.value === editForm.semester)) {
      return editForm.semester;
    }
    return editSemesterOptions[0]?.value || "Semester 1";
  }, [editForm.semester, editSemesterOptions]);

  const showBanner = (type, text) => {
    setBanner({ type, text });
    setTimeout(() => setBanner({ type: "", text: "" }), 4500);
  };

  const persistSections = async (nextSections, successMsg) => {
    setSavingSections(true);
    try {
      const res = await fetch(`${API_BASE_URL}/admin/faculty-portal/sections`, {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sections: nextSections }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.success) {
        throw new Error(json?.message || "Failed to save sections.");
      }
      setSections(Array.isArray(json.data) ? json.data : nextSections);
      showBanner("success", successMsg);
    } catch (err) {
      showBanner("error", err.message || "Could not update sections.");
    } finally {
      setSavingSections(false);
    }
  };

  const handleAddSection = async (e) => {
    e.preventDefault();
    const trimmed = newSectionName.trim();
    if (!trimmed) return;
    if (sections.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
      showBanner("error", `Section "${trimmed}" already exists.`);
      return;
    }
    const next = [...sections, trimmed];
    setNewSectionName("");
    await persistSections(next, `Added section "${trimmed}".`);
  };

  const handleRemoveSection = async (target) => {
    const next = sections.filter((s) => s !== target);
    await persistSections(next, `Removed section "${target}".`);
  };

  React.useEffect(() => {
    let active = true;

    async function loadUsers() {
      try {
        const [usersRes, pendingRes] = await Promise.all([
          fetch(`${API_BASE_URL}/auth/users`, {
            cache: "no-store",
            credentials: "include",
          }),
          fetch(`${API_BASE_URL}/auth/pending-signups`, {
            cache: "no-store",
            credentials: "include",
          }),
        ]);
        const [json, pendingJson] = await Promise.all([
          usersRes.json().catch(() => ({})),
          pendingRes.json().catch(() => ({})),
        ]);
        if (!usersRes.ok || !json?.success) {
          throw new Error(json?.message || "Failed to load accounts");
        }
        if (active) {
          setUsers(Array.isArray(json.data) ? json.data : []);
          setPendingSignups(
            Array.isArray(pendingJson?.data)
              ? pendingJson.data.filter((p) => p.status === "pending")
              : [],
          );
        }
      } catch (err) {
        if (active) {
          setBanner({ type: "error", text: err.message });
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadUsers();
    return () => {
      active = false;
    };
  }, []);

  const handleReviewSignup = async (request, action) => {
    if (
      action === "reject" &&
      typeof window !== "undefined" &&
      !window.confirm(
        `Reject ${request.name}'s (${request.email}) signup request?`,
      )
    ) {
      return;
    }

    setReviewingId(String(request._id));
    try {
      const res = await fetch(
        `${API_BASE_URL}/auth/pending-signups/${request._id}`,
        {
          method: "PATCH",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action }),
        },
      );
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.success) {
        throw new Error(json?.message || "Could not review signup request");
      }
      setPendingSignups((prev) =>
        prev.filter((p) => String(p._id) !== String(request._id)),
      );
      if (action === "approve" && json.data) {
        setUsers((prev) => [json.data, ...prev]);
        showBanner(
          "success",
          `Verified and created account for ${json.data.name} (${json.data.email}).`,
        );
      } else {
        showBanner("success", `Rejected signup request from ${request.email}.`);
      }
    } catch (err) {
      showBanner("error", err.message);
    } finally {
      setReviewingId("");
    }
  };

  const resetCreateForm = () => {
    setName("");
    setEmail("");
    setPassword("");
    setDepartment(defaultDept);
    setProgramme("");
    setSemester("Semester 1");
    setSection("");
    setRegistrationCode("");
    setDesignation("");
  };

  const handleCreateAccount = async (e) => {
    e.preventDefault();

    if (password.length < 6) {
      showBanner("error", "Password must be at least 6 characters.");
      return;
    }

    if ((role === "student" || role === "faculty") && !department.trim()) {
      showBanner("error", "Please select a Department.");
      return;
    }

    if (role === "student") {
      if (!effectiveProgramme) {
        showBanner("error", "Please select an Enrolled Programme.");
        return;
      }
      if (!registrationCode.trim()) {
        showBanner("error", "Student Roll No is required.");
        return;
      }
    }

    if (role === "faculty" && !registrationCode.trim()) {
      showBanner("error", "Faculty ID is required.");
      return;
    }

    setCreating(true);
    try {
      const payload = {
        name: name.trim(),
        email: email.trim(),
        password,
        role,
        department:
          role === "student" || role === "faculty"
            ? department.trim()
            : department.trim() || "Administration",
        programme: role === "student" ? effectiveProgramme : "",
        semester: role === "student" ? effectiveSemester : "",
        section: role === "student" ? section.trim() : "",
        registrationCode: registrationCode.trim(),
        subRole:
          role === "student"
            ? `${effectiveProgramme} • ${effectiveSemester}`
            : designation.trim() ||
              (role === "Super Admin"
                ? "Super Admin"
                : role === "admin"
                  ? "Administrator"
                  : ""),
      };

      const res = await fetch(`${API_BASE_URL}/auth/users`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.success) {
        throw new Error(json?.message || "Failed to create account");
      }

      const createdRole = getEffectiveRole(json.data);
      setUsers((prev) => [json.data, ...prev]);
      resetCreateForm();
      showBanner(
        "success",
        `Created ${ROLE_META[createdRole]?.label || "User"} account for ${json.data.name}.`,
      );
    } catch (err) {
      showBanner("error", err.message);
    } finally {
      setCreating(false);
    }
  };

  const openEditDrawer = (user) => {
    setResetTarget(null);
    setEditTarget(user);
    setEditForm({
      name: user.name || "",
      department: user.department || defaultDept,
      programme: user.programme || "",
      semester: user.semester || "Semester 1",
      section: user.section || "",
      registrationCode: user.registrationCode || "",
      subRole: user.subRole || "",
    });
  };

  const handleSaveUserEdit = async (e) => {
    e.preventDefault();
    if (!editTarget) return;

    const targetRole = getEffectiveRole(editTarget);
    if (targetRole === "student" && !editForm.registrationCode.trim()) {
      showBanner("error", "Student Roll No cannot be empty.");
      return;
    }

    setSavingEdit(true);
    try {
      const payload = {
        name: editForm.name.trim(),
        department: editForm.department.trim(),
        registrationCode: editForm.registrationCode.trim(),
        programme: targetRole === "student" ? editEffectiveProgramme : "",
        semester: targetRole === "student" ? editEffectiveSemester : "",
        section: targetRole === "student" ? editForm.section.trim() : "",
        subRole:
          targetRole === "student"
            ? `${editEffectiveProgramme} • ${editEffectiveSemester}`
            : editForm.subRole.trim(),
      };

      const res = await fetch(`${API_BASE_URL}/auth/users/${editTarget._id}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.success) {
        throw new Error(json?.message || "Failed to update account details");
      }

      setUsers((prev) =>
        prev.map((u) => (u._id === editTarget._id ? json.data : u)),
      );
      setEditTarget(null);
      showBanner(
        "success",
        `Updated profile & academic assignment for ${json.data.name}.`,
      );
    } catch (err) {
      showBanner("error", err.message);
    } finally {
      setSavingEdit(false);
    }
  };

  const handleToggleActive = async (user) => {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/users/${user._id}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !user.active }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.success) {
        throw new Error(json?.message || "Failed to update status");
      }
      setUsers((prev) => prev.map((u) => (u._id === user._id ? json.data : u)));
      showBanner(
        "success",
        `${user.name} is now ${json.data.active ? "Active" : "Suspended"}.`,
      );
    } catch (err) {
      showBanner("error", err.message);
    }
  };

  const handleRoleChange = async (user, nextRole) => {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/users/${user._id}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: nextRole }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.success) {
        throw new Error(json?.message || "Failed to update role");
      }
      setUsers((prev) => prev.map((u) => (u._id === user._id ? json.data : u)));
      showBanner("success", `Updated ${user.name}'s role to ${nextRole}.`);
    } catch (err) {
      showBanner("error", err.message);
    }
  };

  const handlePasswordReset = async (e) => {
    e.preventDefault();
    if (!resetTarget || newPassword.length < 6) {
      showBanner("error", "New password must be at least 6 characters.");
      return;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/auth/users/${resetTarget._id}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: newPassword }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.success) {
        throw new Error(json?.message || "Password reset failed");
      }
      setResetTarget(null);
      setNewPassword("");
      showBanner("success", `Password updated for ${resetTarget.email}.`);
    } catch (err) {
      showBanner("error", err.message);
    }
  };

  const handleDeleteUser = async (user) => {
    if (
      typeof window !== "undefined" &&
      !window.confirm(`Permanently remove ${user.name} (${user.email})?`)
    ) {
      return;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/auth/users/${user._id}`, {
        method: "DELETE",
        credentials: "include",
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.success) {
        throw new Error(json?.message || "Failed to delete account");
      }
      setUsers((prev) => prev.filter((u) => u._id !== user._id));
      showBanner("success", `Removed account ${user.email}.`);
    } catch (err) {
      showBanner("error", err.message);
    }
  };

  const counts = React.useMemo(
    () => ({
      all: users.length,
      superAdmin: users.filter((u) => getEffectiveRole(u) === "Super Admin")
        .length,
      admin: users.filter((u) => getEffectiveRole(u) === "admin").length,
      faculty: users.filter((u) => getEffectiveRole(u) === "faculty").length,
      student: users.filter((u) => getEffectiveRole(u) === "student").length,
    }),
    [users],
  );

  const filteredUsers = React.useMemo(() => {
    return users.filter((u) => {
      const effRole = getEffectiveRole(u);
      if (roleFilter !== "all" && effRole !== roleFilter) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        u.name?.toLowerCase().includes(q) ||
        u.email?.toLowerCase().includes(q) ||
        u.department?.toLowerCase().includes(q) ||
        u.programme?.toLowerCase().includes(q) ||
        u.section?.toLowerCase().includes(q) ||
        u.registrationCode?.toLowerCase().includes(q)
      );
    });
  }, [users, roleFilter, searchQuery]);

  const activeMeta = ROLE_META[role] || ROLE_META.student;
  const editTargetRole = editTarget ? getEffectiveRole(editTarget) : "student";

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Header */}
      <div className="rounded-3xl border border-border/80 bg-card/90 p-5 shadow-xs sm:p-6">
        <div className="mb-1.5 inline-flex items-center gap-1.5 rounded-full border border-amber-500/35 bg-amber-500/10 px-3 py-0.5 text-[11px] font-bold tracking-widest text-amber-600 uppercase dark:text-amber-400">
          <Users className="h-3 w-3" />
          <span>Identity & Access Control</span>
        </div>
        <h1 className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
          Roles & Institutional Accounts
        </h1>
        <p className="mt-1 text-xs text-muted-foreground">
          Provision new accounts or click the edit icon on any row to update a
          student or faculty member&apos;s Department, Programme, Semester, or
          Roll/Staff ID.
        </p>
      </div>

      {/* Feedback Banner */}
      {banner.text && (
        <div
          className={`flex items-center gap-2 rounded-2xl border px-4 py-3 text-xs font-semibold ${
            banner.type === "error"
              ? "border-destructive/40 bg-destructive/10 text-destructive"
              : "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
          }`}
        >
          {banner.type === "error" ? (
            <AlertCircle className="h-4 w-4 shrink-0" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
          )}
          <span>{banner.text}</span>
        </div>
      )}

      {/* Pending Self-Registration Signups */}
      <div className="rounded-3xl border border-border/80 bg-card/90 p-5 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <UserPlus className="h-4 w-4 text-amber-500" />
              <h2 className="text-sm font-bold text-foreground">
                Pending Signup Requests
              </h2>
              {pendingSignups.length > 0 && (
                <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-600 dark:text-amber-400">
                  {pendingSignups.length}
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              New student and faculty signups wait here. The account is created
              only after you approve the request.
            </p>
          </div>
        </div>

        {pendingSignups.length === 0 ? (
          <p className="mt-3 text-xs text-muted-foreground">
            No signup requests are waiting for approval.
          </p>
        ) : (
          <div className="mt-4 space-y-2">
            {pendingSignups.map((req) => {
              const meta = ROLE_META[req.role] || ROLE_META.student;
              const RoleIcon = meta.icon;
              const busy = reviewingId === String(req._id);
              return (
                <div
                  key={req._id}
                  className="flex flex-col justify-between gap-3 rounded-2xl border border-border/80 bg-background/60 p-3.5 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-2 text-xs font-bold text-foreground">
                      <span>{req.name}</span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${meta.badgeCls}`}
                      >
                        <RoleIcon className="h-3 w-3" />
                        <span>{meta.label}</span>
                      </span>
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">
                      {req.email}
                      {req.registrationCode ? ` • ${req.registrationCode}` : ""}
                      {req.department ? ` • ${req.department}` : ""}
                      {req.role === "student" && req.programme
                        ? ` • ${req.programme} • ${req.semester || "Semester 1"}${req.section ? ` • ${req.section}` : ""}`
                        : req.subRole
                          ? ` • ${req.subRole}`
                          : ""}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <Button
                      type="button"
                      size="sm"
                      disabled={busy}
                      onClick={() => handleReviewSignup(req, "approve")}
                      className="rounded-xl bg-emerald-500 px-3 text-[11px] font-bold text-slate-950 hover:bg-emerald-400"
                    >
                      {busy ? (
                        <Loader2 className="mr-1 h-3 w-3 animate-spin" />
                      ) : (
                        <CheckCircle2 className="mr-1 h-3 w-3" />
                      )}
                      <span>Verify & Create</span>
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      disabled={busy}
                      onClick={() => handleReviewSignup(req, "reject")}
                      className="rounded-xl px-3 text-[11px] font-bold text-destructive hover:bg-destructive/10"
                    >
                      <XCircle className="mr-1 h-3 w-3" />
                      <span>Reject</span>
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Manage Academic Sections Card */}
      <div className="rounded-3xl border border-border/80 bg-card/90 p-5 shadow-xs sm:p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-amber-500" />
              <h2 className="text-sm font-bold text-foreground">
                Manage Academic Sections
              </h2>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Add or remove sections available in student assignment dropdowns
              and Faculty Portal filters. Removing a section does not erase
              existing student records.
            </p>
          </div>

          <form
            onSubmit={handleAddSection}
            className="flex w-full items-center gap-2 sm:w-auto"
          >
            <input
              type="text"
              placeholder="e.g. Section E or Morning A"
              value={newSectionName}
              onChange={(e) => setNewSectionName(e.target.value)}
              className="w-full rounded-xl border border-border/80 bg-background/90 px-3 py-2 text-xs text-foreground focus:border-amber-500 focus:outline-none sm:w-56"
            />
            <Button
              type="submit"
              size="sm"
              disabled={savingSections || !newSectionName.trim()}
              className="shrink-0 rounded-xl bg-amber-500 px-4 text-xs font-bold text-slate-950 hover:bg-amber-400"
            >
              <Plus className="mr-1 h-3.5 w-3.5" />
              <span>Add</span>
            </Button>
          </form>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {sections.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              No sections configured yet. Add one above.
            </p>
          ) : (
            sections.map((sec) => (
              <span
                key={sec}
                className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-background/80 px-3 py-1 text-xs font-semibold text-foreground"
              >
                <span>{sec}</span>
                <button
                  type="button"
                  disabled={savingSections}
                  onClick={() => handleRemoveSection(sec)}
                  aria-label={`Remove ${sec}`}
                  title={`Remove ${sec}`}
                  className="cursor-pointer rounded-full p-0.5 text-muted-foreground transition hover:bg-destructive/15 hover:text-destructive disabled:opacity-40"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))
          )}
        </div>
      </div>

      {/* Provision New Account Form */}
      <form
        onSubmit={handleCreateAccount}
        className="space-y-4 rounded-3xl border border-border/80 bg-card/90 p-5 shadow-xs sm:p-6"
      >
        <div className="flex items-center gap-2">
          <UserPlus className="h-4 w-4 text-amber-500" />
          <h2 className="text-sm font-bold text-foreground">
            Provision New Portal Account
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-foreground">
              Portal Role *
            </label>
            <select
              value={role}
              onChange={(e) => {
                setRole(e.target.value);
                setRegistrationCode("");
                setDesignation("");
              }}
              className="w-full rounded-xl border border-border/80 bg-background/90 px-3 py-2 text-xs font-semibold text-foreground focus:border-amber-500 focus:outline-none"
            >
              <option value="student">Student (/student)</option>
              <option value="faculty">Faculty / Staff (/faculty)</option>
              {amISuperAdmin && (
                <>
                  <option value="admin">Administrator (/admin)</option>
                  <option value="Super Admin">Super Admin (/admin)</option>
                </>
              )}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-foreground">
              Full Name *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Aarav Sharma"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-border/80 bg-background/90 px-3 py-2 text-xs text-foreground focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-foreground">
              Institutional Email *
            </label>
            <input
              type="email"
              required
              placeholder="you@institution.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-border/80 bg-background/90 px-3 py-2 text-xs text-foreground focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-foreground">
              Password *
            </label>
            <input
              type="password"
              required
              minLength={6}
              placeholder="Min 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-border/80 bg-background/90 px-3 py-2 text-xs text-foreground focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-foreground">
              {role === "student" || role === "faculty"
                ? "Department *"
                : "Administrative Unit"}
            </label>
            {(role === "student" || role === "faculty") &&
            departments.length > 0 ? (
              <select
                required
                value={department}
                onChange={(e) => {
                  setDepartment(e.target.value);
                  setProgramme("");
                }}
                className="w-full rounded-xl border border-border/80 bg-background/90 px-3 py-2 text-xs font-medium text-foreground focus:border-amber-500 focus:outline-none"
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
                required={role === "student" || role === "faculty"}
                placeholder={
                  role === "student" || role === "faculty"
                    ? "e.g. Engineering"
                    : "e.g. Central Administration"
                }
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full rounded-xl border border-border/80 bg-background/90 px-3 py-2 text-xs text-foreground focus:border-amber-500 focus:outline-none"
              />
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-foreground">
              {activeMeta.codeLabel}
            </label>
            <input
              type="text"
              required={role === "student" || role === "faculty"}
              placeholder={activeMeta.codePlaceholder}
              value={registrationCode}
              onChange={(e) => setRegistrationCode(e.target.value)}
              className="w-full rounded-xl border border-border/80 bg-background/90 px-3 py-2 text-xs text-foreground focus:border-amber-500 focus:outline-none"
            />
          </div>

          {role === "student" ? (
            <>
              <div>
                <label className="mb-1 block text-xs font-semibold text-foreground">
                  Enrolled Programme *
                </label>
                {availablePrograms.length > 0 ? (
                  <select
                    required
                    value={effectiveProgramme}
                    onChange={(e) => {
                      setProgramme(e.target.value);
                      setSemester("Semester 1");
                    }}
                    className="w-full rounded-xl border border-border/80 bg-background/90 px-3 py-2 text-xs font-medium text-foreground focus:border-amber-500 focus:outline-none"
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
                    className="w-full rounded-xl border border-border/80 bg-background/90 px-3 py-2 text-xs text-foreground focus:border-amber-500 focus:outline-none"
                  />
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-foreground">
                  Current Semester *
                </label>
                <select
                  required
                  value={effectiveSemester}
                  onChange={(e) => setSemester(e.target.value)}
                  className="w-full rounded-xl border border-border/80 bg-background/90 px-3 py-2 text-xs font-medium text-foreground focus:border-amber-500 focus:outline-none"
                >
                  {semesterOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-foreground">
                  Section
                </label>
                <select
                  value={section}
                  onChange={(e) => setSection(e.target.value)}
                  className="w-full rounded-xl border border-border/80 bg-background/90 px-3 py-2 text-xs font-medium text-foreground focus:border-amber-500 focus:outline-none"
                >
                  <option value="">Unassigned</option>
                  {sections.map((sec) => (
                    <option key={sec} value={sec}>
                      {sec}
                    </option>
                  ))}
                </select>
              </div>
            </>
          ) : (
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-foreground">
                {activeMeta.designationLabel}
              </label>
              <input
                type="text"
                placeholder={activeMeta.designationPlaceholder}
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
                className="w-full rounded-xl border border-border/80 bg-background/90 px-3 py-2 text-xs text-foreground focus:border-amber-500 focus:outline-none"
              />
            </div>
          )}
        </div>

        <div className="flex justify-end pt-1">
          <Button
            type="submit"
            disabled={creating}
            className="rounded-xl bg-amber-500 px-6 text-xs font-bold text-slate-950 hover:bg-amber-400"
          >
            {creating ? (
              <>
                <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                <span>Creating Account...</span>
              </>
            ) : (
              <>
                <UserPlus className="mr-1.5 h-3.5 w-3.5" />
                <span>Create {activeMeta.label} Account</span>
              </>
            )}
          </Button>
        </div>
      </form>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-border/80 bg-card/80 p-3 sm:flex-row sm:items-center">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: "all", label: `All (${counts.all})` },
            { id: "Super Admin", label: `Super Admins (${counts.superAdmin})` },
            { id: "admin", label: `Admins (${counts.admin})` },
            { id: "faculty", label: `Faculty (${counts.faculty})` },
            { id: "student", label: `Students (${counts.student})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setRoleFilter(tab.id)}
              className={`cursor-pointer rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                roleFilter === tab.id
                  ? "bg-amber-500 text-slate-950"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search name, email, ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-border/80 bg-background/90 py-1.5 pr-3 pl-8 text-xs text-foreground focus:border-amber-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Edit Existing User Academic / Identity Drawer */}
      {editTarget && (
        <form
          onSubmit={handleSaveUserEdit}
          className="space-y-4 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-bold text-foreground">
                Edit Institutional & Academic Details — {editTarget.name} (
                {editTarget.email})
              </p>
              <p className="text-[11px] text-muted-foreground">
                Only Administrators and Super Admins can modify Department,
                Programme, Semester, or Roll/Staff IDs.
              </p>
            </div>
            <span className="rounded-full bg-background/80 px-2.5 py-1 text-[11px] font-bold text-foreground">
              {ROLE_META[editTargetRole]?.label || editTargetRole}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-foreground">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={editForm.name}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, name: e.target.value }))
                }
                className="w-full rounded-xl border border-border/80 bg-background px-3 py-2 text-xs text-foreground focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-foreground">
                Department *
              </label>
              {(editTargetRole === "student" || editTargetRole === "faculty") &&
              departments.length > 0 ? (
                <select
                  value={editForm.department}
                  onChange={(e) =>
                    setEditForm((prev) => ({
                      ...prev,
                      department: e.target.value,
                      programme: "",
                    }))
                  }
                  className="w-full rounded-xl border border-border/80 bg-background px-3 py-2 text-xs font-medium text-foreground focus:border-amber-500 focus:outline-none"
                >
                  {Array.from(
                    new Set([
                      ...departments,
                      ...(editForm.department ? [editForm.department] : []),
                    ]),
                  ).map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  value={editForm.department}
                  onChange={(e) =>
                    setEditForm((prev) => ({
                      ...prev,
                      department: e.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-border/80 bg-background px-3 py-2 text-xs text-foreground focus:border-amber-500 focus:outline-none"
                />
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-foreground">
                {ROLE_META[editTargetRole]?.codeLabel || "ID / Roll No"}
              </label>
              <input
                type="text"
                required={editTargetRole === "student"}
                value={editForm.registrationCode}
                onChange={(e) =>
                  setEditForm((prev) => ({
                    ...prev,
                    registrationCode: e.target.value,
                  }))
                }
                className="w-full rounded-xl border border-border/80 bg-background px-3 py-2 text-xs text-foreground focus:border-amber-500 focus:outline-none"
              />
            </div>

            {editTargetRole === "student" ? (
              <>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-foreground">
                    Enrolled Programme *
                  </label>
                  {editAvailablePrograms.length > 0 ? (
                    <select
                      value={editEffectiveProgramme}
                      onChange={(e) =>
                        setEditForm((prev) => ({
                          ...prev,
                          programme: e.target.value,
                        }))
                      }
                      className="w-full rounded-xl border border-border/80 bg-background px-3 py-2 text-xs font-medium text-foreground focus:border-amber-500 focus:outline-none"
                    >
                      {editAvailablePrograms.map((prog) => (
                        <option key={prog.id} value={prog.title}>
                          {prog.title} ({prog.durationYears} Yr)
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="text"
                      value={editForm.programme}
                      onChange={(e) =>
                        setEditForm((prev) => ({
                          ...prev,
                          programme: e.target.value,
                        }))
                      }
                      className="w-full rounded-xl border border-border/80 bg-background px-3 py-2 text-xs text-foreground focus:border-amber-500 focus:outline-none"
                    />
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-foreground">
                    Current Semester *
                  </label>
                  <select
                    value={editEffectiveSemester}
                    onChange={(e) =>
                      setEditForm((prev) => ({
                        ...prev,
                        semester: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-border/80 bg-background px-3 py-2 text-xs font-medium text-foreground focus:border-amber-500 focus:outline-none"
                  >
                    {editSemesterOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-foreground">
                    Section
                  </label>
                  <select
                    value={editForm.section}
                    onChange={(e) =>
                      setEditForm((prev) => ({
                        ...prev,
                        section: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-border/80 bg-background px-3 py-2 text-xs font-medium text-foreground focus:border-amber-500 focus:outline-none"
                  >
                    <option value="">Unassigned</option>
                    {Array.from(
                      new Set([
                        ...sections,
                        ...(editForm.section ? [editForm.section] : []),
                      ]),
                    ).map((sec) => (
                      <option key={sec} value={sec}>
                        {sec}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            ) : (
              <div>
                <label className="mb-1 block text-xs font-semibold text-foreground">
                  Designation / Title
                </label>
                <input
                  type="text"
                  value={editForm.subRole}
                  onChange={(e) =>
                    setEditForm((prev) => ({
                      ...prev,
                      subRole: e.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-border/80 bg-background px-3 py-2 text-xs text-foreground focus:border-amber-500 focus:outline-none"
                />
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => setEditTarget(null)}
              className="rounded-xl text-xs"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={savingEdit}
              className="rounded-xl bg-amber-500 px-5 text-xs font-bold text-slate-950 hover:bg-amber-400"
            >
              {savingEdit ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </form>
      )}

      {/* Password Reset Inline Drawer */}
      {resetTarget && (
        <form
          onSubmit={handlePasswordReset}
          className="flex flex-col justify-between gap-3 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 sm:flex-row sm:items-center"
        >
          <div className="text-xs">
            <p className="font-bold text-foreground">
              Reset Password for {resetTarget.name} ({resetTarget.email})
            </p>
            <p className="text-muted-foreground">
              Enter a new password (minimum 6 characters).
            </p>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="password"
              required
              minLength={6}
              placeholder="New password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="rounded-xl border border-border/80 bg-background px-3 py-1.5 text-xs text-foreground focus:border-amber-500 focus:outline-none"
            />
            <Button
              type="submit"
              size="sm"
              className="rounded-xl bg-amber-500 text-xs font-bold text-slate-950 hover:bg-amber-400"
            >
              Update
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => {
                setResetTarget(null);
                setNewPassword("");
              }}
              className="rounded-xl text-xs"
            >
              Cancel
            </Button>
          </div>
        </form>
      )}

      {/* Accounts Table */}
      <div className="overflow-hidden rounded-3xl border border-border/80 bg-card/90 shadow-xs">
        {loading ? (
          <div className="flex items-center justify-center gap-2 p-12 text-xs text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin text-amber-500" />
            <span>Loading portal accounts...</span>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="p-12 text-center text-xs text-muted-foreground">
            No matching user accounts found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border/70 bg-background/60 text-[11px] font-bold tracking-wider text-muted-foreground uppercase">
                <tr>
                  <th className="px-4 py-3.5">User & ID</th>
                  <th className="px-4 py-3.5">Portal Role</th>
                  <th className="px-4 py-3.5">
                    Department / Programme & Semester
                  </th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {filteredUsers.map((user) => {
                  const effRole = getEffectiveRole(user);
                  const meta = ROLE_META[effRole] || ROLE_META.admin;
                  const RoleIcon = meta.icon;
                  const isSelf = String(user._id) === currentUserId;
                  const isProtectedAdmin =
                    effRole === "Super Admin" || effRole === "admin";
                  const canManageRow =
                    !isSelf && (!isProtectedAdmin || amISuperAdmin);

                  return (
                    <tr
                      key={user._id}
                      className="transition-colors hover:bg-accent/40"
                    >
                      <td className="px-4 py-3.5">
                        <p className="font-bold text-foreground">
                          {user.name}{" "}
                          {isSelf && (
                            <span
                              suppressHydrationWarning
                              className="ml-1 rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-600 dark:text-amber-400"
                            >
                              You
                            </span>
                          )}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {user.email}
                          {user.registrationCode
                            ? ` • ${user.registrationCode}`
                            : ""}
                        </p>
                      </td>

                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${meta.badgeCls}`}
                          >
                            <RoleIcon className="h-3 w-3" />
                            <span>{meta.label}</span>
                          </span>
                          <select
                            aria-label="Change role"
                            value={effRole}
                            disabled={!canManageRow}
                            onChange={(e) =>
                              handleRoleChange(user, e.target.value)
                            }
                            className="rounded-lg border border-border/70 bg-background px-2 py-1 text-[11px] text-foreground disabled:opacity-50"
                          >
                            {amISuperAdmin && (
                              <>
                                <option value="Super Admin">Super Admin</option>
                                <option value="admin">admin</option>
                              </>
                            )}
                            <option value="faculty">faculty</option>
                            <option value="student">student</option>
                          </select>
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        <p className="font-medium text-foreground">
                          {user.department || "—"}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {effRole === "student" && user.programme
                            ? `${user.programme} • ${user.semester || "Semester 1"}${user.section ? ` • ${user.section}` : ""}`
                            : user.subRole || "General"}
                        </p>
                      </td>

                      <td className="px-4 py-3.5">
                        <button
                          type="button"
                          disabled={!canManageRow}
                          onClick={() => handleToggleActive(user)}
                          className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                            user.active
                              ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                              : "bg-red-500/15 text-red-600 dark:text-red-400"
                          }`}
                        >
                          {user.active ? (
                            <>
                              <CheckCircle2 className="h-3 w-3" />
                              <span>Active</span>
                            </>
                          ) : (
                            <>
                              <XCircle className="h-3 w-3" />
                              <span>Suspended</span>
                            </>
                          )}
                        </button>
                      </td>

                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            disabled={!canManageRow && !isSelf}
                            title="Edit Department, Programme, Semester or Roll ID"
                            onClick={() => openEditDrawer(user)}
                            className="h-8 w-8 rounded-lg text-muted-foreground hover:text-amber-500 disabled:opacity-40"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>

                          <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            disabled={!canManageRow && !isSelf}
                            title="Reset password"
                            onClick={() => {
                              setEditTarget(null);
                              setResetTarget(user);
                              setNewPassword("");
                            }}
                            className="h-8 w-8 rounded-lg text-muted-foreground hover:text-amber-500 disabled:opacity-40"
                          >
                            <KeyRound className="h-3.5 w-3.5" />
                          </Button>

                          <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            disabled={!canManageRow}
                            title="Delete account"
                            onClick={() => handleDeleteUser(user)}
                            className="h-8 w-8 rounded-lg text-muted-foreground hover:text-destructive disabled:opacity-40"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
