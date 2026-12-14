import { buildJsonLd, buildPageMetadata, fetchSeoContext } from "@/lib/seo";
import { defaultCoursesPageData } from "@/lib/coursesFallbackData";
import CoursesHeroSection from "@/components/courses/CoursesHeroSection";
import CourseCatalogSection from "@/components/courses/CourseCatalogSection";
import CourseCompareSection from "@/components/courses/CourseCompareSection";

const RAW_API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
const API_BASE_URL = RAW_API_BASE.endsWith("/api")
  ? RAW_API_BASE
  : `${RAW_API_BASE}/api`;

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

export async function generateMetadata() {
  return buildPageMetadata("courses", {
    title: "Academic Programmes & Courses",
    description:
      "Explore accredited undergraduate and postgraduate degrees in Computing, AI, Cybersecurity, Business, and Applied Sciences.",
    path: "/courses",
  });
}

export default async function CoursesPage() {
  const [data, seoContext] = await Promise.all([
    getCoursesPageData(),
    fetchSeoContext("courses"),
  ]);

  const jsonLd = buildJsonLd(
    { ...seoContext.pageSeo, ...(data?.seo || {}) },
    {},
    seoContext.settings,
  );

  const courses =
    Array.isArray(data?.courses) && data.courses.length > 0
      ? data.courses
      : defaultCoursesPageData.courses;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="relative bg-transparent">
        <CoursesHeroSection
          heroData={data?.hero || defaultCoursesPageData.hero}
        />

        <CourseCatalogSection
          sectionHeader={
            data?.catalogSection || defaultCoursesPageData.catalogSection
          }
          courses={courses}
        />

        <CourseCompareSection
          comparatorConfig={
            data?.comparator || defaultCoursesPageData.comparator
          }
          courses={courses}
        />
      </div>
    </>
  );
}
