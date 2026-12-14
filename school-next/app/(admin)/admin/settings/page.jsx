import SettingsPageEditorClient from "@/components/admin/settings/SettingsPageEditorClient";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

async function getGlobalSettingsData() {
  try {
    const res = await fetch(`${API_BASE_URL}/settings`, {
      cache: "no-store",
    });
    if (!res.ok) return {};
    const json = await res.json();
    return json?.data || json || {};
  } catch {
    return {};
  }
}

export default async function AdminGlobalSettingsPage() {
  const initialData = await getGlobalSettingsData();
  return <SettingsPageEditorClient initialData={initialData} />;
}
