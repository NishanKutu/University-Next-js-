import ContactPageEditorClient from "@/components/admin/contactpage/ContactPageEditorClient";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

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

export default async function AdminContactEditorPage() {
  const initialData = await getContactPageData();
  return (
    <ContactPageEditorClient initialData={initialData} defaultTab="channels" />
  );
}
