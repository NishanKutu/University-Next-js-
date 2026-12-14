import ScholarshipsPageEditorClient from "@/components/admin/scholarship_page/ScholarshipsPageEditorClient";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

async function getScholarshipsPageData() {
  try {
    const res = await fetch(`${API_BASE_URL}/pages/scholarships`, {
      cache: "no-store",
    });
    if (!res.ok) return {};
    const json = await res.json();
    return json?.data || json || {};
  } catch {
    return {};
  }
}

export default async function AdminScholarshipsEditorPage() {
  const initialData = await getScholarshipsPageData();
  return <ScholarshipsPageEditorClient initialData={initialData} />;
}
