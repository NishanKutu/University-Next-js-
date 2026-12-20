import UsersManagerClient from "./UsersManagerClient";
import { parseDurationYears } from "@/lib/courseDuration";

const RAW_API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
const API_BASE_URL = RAW_API_BASE.endsWith("/api")
  ? RAW_API_BASE
  : `${RAW_API_BASE}/api`;

async function getInstitutionalCatalog() {
  try {
    const res = await fetch(`${API_BASE_URL}/pages/courses`, {
      cache: "no-store",
    });
    const json = res.ok ? await res.json() : {};
    const courseData = json?.data?.data || json?.data || {};

    const allCourses = Array.isArray(courseData.courses)
      ? courseData.courses
      : Array.isArray(courseData.programmes)
        ? courseData.programmes
        : [];

    const rawCourses = allCourses.filter((c) => c && c.enabled !== false);

    const explicitDepartments = Array.isArray(courseData.departments)
      ? courseData.departments.filter(Boolean)
      : [];

    const departments = Array.from(
      new Set([
        ...explicitDepartments,
        ...rawCourses
          .map((c) =>
            String(c?.department || c?.school || c?.faculty || "").trim(),
          )
          .filter(Boolean),
      ]),
    );

    const programs = rawCourses
      .map((c) => {
        const durationYears = parseDurationYears(c);
        return {
          id: c.id || c._id || c.title,
          title: String(c?.title || c?.name || "").trim(),
          code: String(c?.code || "").trim(),
          department: String(
            c?.department || c?.school || c?.faculty || "",
          ).trim(),
          durationYears,
        };
      })
      .filter((p) => p.title);

    return { departments, programs };
  } catch {
    return { departments: [], programs: [] };
  }
}

export const metadata = {
  title: "Roles & Institutional Accounts | Admin CMS",
};

export default async function AdminUsersPage() {
  const { departments, programs } = await getInstitutionalCatalog();
  return <UsersManagerClient departments={departments} programs={programs} />;
}
