import { cookies } from "next/headers";
import AdminDashboardClient from "@/components/admin/AdminDashboardClient";
import { getServerApiBaseUrl } from "@/lib/authSession";
import { defaultCoursesPageData } from "@/lib/coursesFallbackData";
import { defaultScholarshipsPageData } from "@/lib/scholarshipsFallbackData";
import { defaultTornadoItems } from "@/lib/eventsFallbackData";

const API_BASE_URL = getServerApiBaseUrl();

async function fetchJson(url, headers = {}) {
  try {
    const res = await fetch(url, { cache: "no-store", headers });
    if (!res.ok) return null;
    const json = await res.json();
    return json?.data ?? json ?? null;
  } catch {
    return null;
  }
}

async function getAdminOverview() {
  const cookieStore = await cookies();
  const token = cookieStore.get("institutional_token")?.value;
  const authHeaders = token
    ? { Cookie: `institutional_token=${encodeURIComponent(token)}` }
    : {};

  const [inquiriesRaw, coursesPage, scholarshipsPage, eventsPage] =
    await Promise.all([
      fetchJson(`${API_BASE_URL}/contact`, authHeaders),
      fetchJson(`${API_BASE_URL}/pages/courses`),
      fetchJson(`${API_BASE_URL}/pages/scholarships`),
      fetchJson(`${API_BASE_URL}/pages/events`),
    ]);

  const rawInquiries = Array.isArray(inquiriesRaw) ? inquiriesRaw : [];
  const inquiries = rawInquiries.map((item, idx) => {
    const fd =
      item?.formData && typeof item.formData === "object" ? item.formData : {};
    const rawStatus = String(item?.status || "new")
      .trim()
      .toLowerCase();
    const statusLabel =
      rawStatus.charAt(0).toUpperCase() + rawStatus.slice(1);
    const id = String(item._id || item.id || item.refId || `inq-${idx}`);
    return {
      ...item,
      id,
      refId:
        item.refId ||
        item.referenceId ||
        (item._id
          ? `INQ-${String(item._id).slice(-6).toUpperCase()}`
          : `INQ-${idx + 1}`),
      fullName:
        fd.fullName ||
        fd.name ||
        item.fullName ||
        item.name ||
        "Prospective Student",
      department:
        fd.department ||
        fd.subject ||
        item.department ||
        item.subject ||
        "General Inquiry",
      programInterest:
        fd.programInterest ||
        fd.programme ||
        fd.program ||
        item.programInterest ||
        "",
      message: fd.message || fd.inquiry || item.message || "",
      status: statusLabel,
    };
  });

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
