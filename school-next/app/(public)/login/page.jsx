import { Suspense } from "react";
import LoginClient from "./LoginClient";

const RAW_API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
const API_BASE_URL = RAW_API_BASE.endsWith("/api")
  ? RAW_API_BASE
  : `${RAW_API_BASE}/api`;

async function getGlobalSettings() {
  try {
    const res = await fetch(`${API_BASE_URL}/settings`, { cache: "no-store" });
    if (!res.ok) return {};
    const json = await res.json();
    return json?.data || json || {};
  } catch {
    return {};
  }
}

export const metadata = {
  title: "Portal Sign In",
  description:
    "Sign in to the Student Portal, Faculty Portal, or Administrator CMS.",
  robots: { index: false, follow: false },
};

export default async function LoginPage() {
  const settings = await getGlobalSettings();
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <LoginClient settings={settings} />
    </Suspense>
  );
}
