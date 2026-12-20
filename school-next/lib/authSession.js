const RAW_API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
export const API_BASE_URL = RAW_API_BASE.endsWith("/api")
  ? RAW_API_BASE
  : `${RAW_API_BASE}/api`;

export const ROLE_DESTINATIONS = {
  admin: "/admin",
  faculty: "/faculty",
  student: "/student",
};

export function saveAuthSession({ token, user }) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem("institutional_admin_token", token);
  window.localStorage.setItem("institutional_user", JSON.stringify(user));

  const maxAge = 7 * 24 * 60 * 60;
  document.cookie = `institutional_token=${encodeURIComponent(token)}; path=/; max-age=${maxAge}; SameSite=Lax`;
  document.cookie = `institutional_role=${encodeURIComponent(user.role)}; path=/; max-age=${maxAge}; SameSite=Lax`;
}

export function getStoredUser() {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem("institutional_user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function getStoredToken() {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem("institutional_admin_token");
}

export function clearAuthSession() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem("institutional_admin_token");
  window.localStorage.removeItem("institutional_user");
  document.cookie = "institutional_token=; path=/; max-age=0; SameSite=Lax";
  document.cookie = "institutional_role=; path=/; max-age=0; SameSite=Lax";
}
