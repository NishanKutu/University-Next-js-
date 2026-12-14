import HomePageEditorClient from "@/components/admin/homepage/HomePageEditorClient";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

async function getHomeData() {
  try {
    const res = await fetch(`${API_BASE_URL}/pages/home`, {
      cache: "no-store",
    });
    if (!res.ok) return {};
    const json = await res.json();
    return json?.data || json || {};
  } catch {
    return {};
  }
}

export default async function AdminHomeEditorPage() {
  const initialData = await getHomeData();
  return <HomePageEditorClient initialData={initialData} />;
}
