import AdminDashboardClient from "@/components/admin/AdminDashboardClient";
import { defaultCoursesPageData } from "@/lib/coursesFallbackData";
import { defaultScholarshipsPageData } from "@/lib/scholarshipsFallbackData";
import { defaultTornadoItems } from "@/lib/eventsFallbackData";

const RAW_API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
const API_BASE_URL = RAW_API_BASE.endsWith("/api")
  ? RAW_API_BASE
  : `${RAW_API_BASE}/api`;

async function fetchJson(url) {
  try {
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) return null;
    const json = await res.json();
    return json?.data ?? json ?? null;
  } catch {
    return null;
  }
}

async function getAdminOverview() {
  const [inquiriesRaw, coursesPage, scholarshipsPage, eventsPage] =
    await Promise.all([
      fetchJson(`${API_BASE_URL}/contact`),
      fetchJson(`${API_BASE_URL}/pages/courses`),
      fetchJson(`${API_BASE_URL}/pages/scholarships`),
      fetchJson(`${API_BASE_URL}/pages/events`),
    ]);

  const rawInquiries = Array.isArray(inquiriesRaw) ? inquiriesRaw : [];
  const inquiries = rawInquiries.map((item, idx) => ({
    ...item,
    id: String(item._id || item.id || item.refId || `inq-${idx}`),
    refId: item.refId || item.referenceId || `INQ-${idx + 1}`,
    fullName: item.fullName || item.name || "Prospective Student",
    department: item.department || item.subject || "General Inquiry",
    status: item.status || "New",
  }));

  const coursesList = Array.isArray(coursesPage?.courses)
    ? coursesPage.courses
    : defaultCoursesPageData.courses;

  const scholarshipsList = Array.isArray(scholarshipsPage?.programs)
    ? scholarshipsPage.programs
    : defaultScholarshipsPageData.programs;

  const eventsList = Array.isArray(eventsPage?.items)
    ? eventsPage.items
    : Array.isArray(eventsPage?.events)
      ? eventsPage.events
      : defaultTornadoItems;

  return {
    inquiries,
    metrics: {
      totalInquiries: inquiries.length,
      totalCourses: coursesList.filter((c) => c.enabled !== false).length,
      totalScholarships: scholarshipsList.filter((s) => s.enabled !== false)
        .length,
      totalEvents: eventsList.filter((e) => e.enabled !== false).length,
    },
  };
}

export default async function AdminDashboardPage() {
  const { metrics, inquiries } = await getAdminOverview();

  return <AdminDashboardClient metrics={metrics} recentInquiries={inquiries} />;
}
