import AdminSidebarLayout from "@/components/admin/AdminSidebarLayout";

const RAW_API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
const API_BASE_URL = RAW_API_BASE.endsWith("/api")
  ? RAW_API_BASE
  : `${RAW_API_BASE}/api`;

async function getInstitutionName() {
  try {
    const res = await fetch(`${API_BASE_URL}/settings`, {
      cache: "no-store",
    });
    if (!res.ok) return "Academic Portal";
    const json = await res.json();
    return json?.data?.institutionName || "Academic Portal";
  } catch {
    return "Academic Portal";
  }
}

export async function generateMetadata() {
  const institutionName = await getInstitutionName();
  return {
    title: {
      default: `Admin CMS Dashboard | ${institutionName}`,
      template: `%s | ${institutionName} Admin`,
    },
    description: `Manage ${institutionName} pages, courses, scholarships, events, applications, and global settings.`,
  };
}

export default function AdminLayout({ children }) {
  return <AdminSidebarLayout>{children}</AdminSidebarLayout>;
}
