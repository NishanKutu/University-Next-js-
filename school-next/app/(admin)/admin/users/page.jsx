import UsersManagerClient from "./UsersManagerClient";
import { parseDurationYears } from "@/lib/courseDuration";
import { getServerApiBaseUrl } from "@/lib/authSession";

const API_BASE_URL = getServerApiBaseUrl();

async function getInstitutionalCatalog() {
  try {
    const [coursesRes, settingsRes] = await Promise.all([
      fetch(`${API_BASE_URL}/pages/courses`, { cache: "no-store" }),
      fetch(`${API_BASE_URL}/settings`, { cache: "no-store" }),
    ]);
    const json = coursesRes.ok ? await coursesRes.json() : {};
    const settingsJson = settingsRes.ok ? await settingsRes.json() : {};
    const courseData = json?.data?.data || json?.data || {};
    const settingsData = settingsJson?.data || settingsJson || {};

    const sections =
      Array.isArray(settingsData.academicSections) &&
      settingsData.academicSections.length > 0
        ? settingsData.academicSections
        : ["Section A", "Section B", "Section C", "Section D"];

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

    return { departments, programs, sections };
  } catch {
    return {
      departments: [],
      programs: [],
      sections: ["Section A", "Section B", "Section C", "Section D"],
    };
  }
}

export const metadata = {
  title: "Roles & Institutional Accounts | Admin CMS",
};

export default async function AdminUsersPage() {
  const { departments, programs, sections } = await getInstitutionalCatalog();
  return (
    <UsersManagerClient
      departments={departments}
      programs={programs}
      initialSections={sections}
    />
  );
}
