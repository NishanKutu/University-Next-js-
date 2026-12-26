import { Suspense } from "react";
import SignupClient from "./SignupClient";
import { parseDurationYears } from "@/lib/courseDuration";

const RAW_API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
const API_BASE_URL = RAW_API_BASE.endsWith("/api")
  ? RAW_API_BASE
  : `${RAW_API_BASE}/api`;

async function getSignupCatalog() {
  try {
    const [settingsRes, coursesRes] = await Promise.all([
      fetch(`${API_BASE_URL}/settings`, { cache: "no-store" }),
      fetch(`${API_BASE_URL}/pages/courses`, { cache: "no-store" }),
    ]);

    const settingsJson = settingsRes.ok ? await settingsRes.json() : {};
    const coursesJson = coursesRes.ok ? await coursesRes.json() : {};

    const settings = settingsJson?.data || settingsJson || {};
    const courseData = coursesJson?.data?.data || coursesJson?.data || {};

    const allCourses = Array.isArray(courseData.courses)
      ? courseData.courses
      : Array.isArray(courseData.programmes)
        ? courseData.programmes
        : [];

    const rawCourses = allCourses.filter((c) => c && c.enabled !== false);

    const explicitDepartments = Array.isArray(courseData.departments)
      ? courseData.departments.filter(Boolean)
      : [];

    const derivedDepartments = Array.from(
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
          level: String(c?.level || "").trim(),
          durationYears,
          duration:
            String(c?.duration || "").trim() ||
            `${durationYears} Years (${durationYears * 2} Semesters)`,
        };
      })
      .filter((p) => p.title);

    const sections =
      Array.isArray(settings?.academicSections) &&
      settings.academicSections.length > 0
        ? settings.academicSections
        : ["Section A", "Section B", "Section C", "Section D"];

    return {
      settings,
      departments: derivedDepartments,
      programs,
      sections,
    };
  } catch {
    return {
      settings: {},
      departments: [],
      programs: [],
      sections: ["Section A", "Section B", "Section C", "Section D"],
    };
  }
}

export const metadata = {
  title: "Create Portal Account",
  description:
    "Register for a Student or Faculty account using your institutional department, programme, and roll number.",
  robots: { index: false, follow: false },
};

export default async function SignupPage() {
  const { settings, departments, programs, sections } =
    await getSignupCatalog();
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <SignupClient
        settings={settings}
        departments={departments}
        programs={programs}
        sections={sections}
      />
    </Suspense>
  );
}
