import ContactPageEditorClient from "@/components/admin/contactpage/ContactPageEditorClient";

const RAW_API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
const API_BASE_URL = RAW_API_BASE.endsWith("/api")
  ? RAW_API_BASE
  : `${RAW_API_BASE}/api`;

async function getContactPageData() {
  try {
    const res = await fetch(`${API_BASE_URL}/pages/contact`, {
      cache: "no-store",
    });
    if (!res.ok) return {};
    const json = await res.json();
    return json?.data || json || {};
  } catch {
    return {};
  }
}

export default async function AdminInquiriesPage() {
  const initialData = await getContactPageData();
  return (
    <ContactPageEditorClient initialData={initialData} defaultTab="inbox" />
  );
}
