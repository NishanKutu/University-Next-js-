import CoursesPageEditorClient from "@/components/admin/coursepage/CoursesPageEditorClient";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

async function getCoursesPageData() {
  try {
    const res = await fetch(`${API_BASE_URL}/pages/courses`, {
      cache: "no-store",
    });
    if (!res.ok) return {};
    const json = await res.json();
    return json?.data || json || {};
  } catch {
    return {};
  }
}

export default async function AdminCoursesEditorPage() {
  const initialData = await getCoursesPageData();
  return <CoursesPageEditorClient initialData={initialData} />;
}
