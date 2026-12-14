import EventsPageEditorClient from "@/components/admin/eventpage/EventsPageEditorClient";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

async function getEventsPageData() {
  try {
    const res = await fetch(`${API_BASE_URL}/pages/events`, {
      cache: "no-store",
    });
    if (!res.ok) return {};
    const json = await res.json();
    return json?.data || json || {};
  } catch {
    return {};
  }
}

export default async function AdminEventsEditorPage() {
  const initialData = await getEventsPageData();
  return <EventsPageEditorClient initialData={initialData} />;
}
