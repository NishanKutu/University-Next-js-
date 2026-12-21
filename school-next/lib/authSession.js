// Browser requests use the same-origin Next.js rewrite proxy (/api -> backend)
// so HttpOnly session cookies work cleanly in both local dev and production.
export const API_BASE_URL = "/api";

export function getServerApiBaseUrl() {
  const raw = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
  const origin = raw.replace(/\/+$/, "").replace(/\/api$/, "");
  return `${origin}/api`;
}

export const ROLE_DESTINATIONS = {
  admin: "/admin",
  faculty: "/faculty",
  student: "/student",
};

// Stores only non-sensitive profile metadata for UI display.
// Authentication tokens are held exclusively in HttpOnly cookies set by the backend.
export function saveAuthSession({ user }) {
  if (typeof window === "undefined") return;
  if (user) {
    window.localStorage.setItem("institutional_user", JSON.stringify(user));
  }
  // Clean up any legacy client-accessible token/role artifacts
  window.localStorage.removeItem("institutional_admin_token");
  window.localStorage.removeItem("admin_token");
  document.cookie = "institutional_role=; path=/; max-age=0; SameSite=Lax";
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

export function clearAuthSession() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem("institutional_user");
  window.localStorage.removeItem("institutional_admin_token");
  window.localStorage.removeItem("admin_token");
  document.cookie = "institutional_role=; path=/; max-age=0; SameSite=Lax";
}

export async function logoutSession() {
  try {
    await fetch(`${API_BASE_URL}/auth/logout`, {
      method: "POST",
      credentials: "include",
    });
  } catch {
    // Clear local display state even if network request fails
  } finally {
    clearAuthSession();
  }
}
