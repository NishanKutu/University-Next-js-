import { buildJsonLd, buildPageMetadata, fetchSeoContext } from "@/lib/seo";
import { defaultScholarshipsPageData } from "@/lib/scholarshipsFallbackData";
import ScholarshipsHeroSection from "@/components/scholarship/ScholarshipsHeroSection";
import ScholarshipCatalogSection from "@/components/scholarship/ScholarshipCatalogSection";
import ScholarshipCalculatorSection from "@/components/scholarship/ScholarshipCalculatorSection.jsx";
import ScholarshipProcessSection from "@/components/scholarship/ScholarshipProcessSection";

const RAW_API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
const API_BASE_URL = RAW_API_BASE.endsWith("/api")
  ? RAW_API_BASE
  : `${RAW_API_BASE}/api`;

async function getScholarshipsPageData() {
  try {
    const res = await fetch(`${API_BASE_URL}/pages/scholarships`, {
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
  return buildPageMetadata("scholarships", {
    title: "Scholarship Programmes & Financial Aid",
    description:
      "Explore merit scholarships, full-ride postgraduate fellowships, global partner exchange grants, and equity awards.",
    path: "/scholarship-programs",
  });
}

export default async function ScholarshipProgramsPage() {
  const [data, seoContext] = await Promise.all([
    getScholarshipsPageData(),
    fetchSeoContext("scholarships"),
  ]);

  const jsonLd = buildJsonLd(
    { ...seoContext.pageSeo, ...(data?.seo || {}) },
    {},
    seoContext.settings,
  );

  const programs =
    Array.isArray(data?.programs) && data.programs.length > 0
      ? data.programs
      : defaultScholarshipsPageData.programs;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="relative bg-transparent">
        <ScholarshipsHeroSection
          heroData={data?.hero || defaultScholarshipsPageData.hero}
        />

        <ScholarshipCatalogSection
          sectionHeader={
            data?.programsSection || defaultScholarshipsPageData.programsSection
          }
          programs={programs}
        />

        <ScholarshipCalculatorSection
          calculatorConfig={
            data?.calculator || defaultScholarshipsPageData.calculator
          }
          programs={programs}
        />

        <ScholarshipProcessSection
          processSteps={
            data?.processSteps || defaultScholarshipsPageData.processSteps
          }
          faqs={data?.faqs || defaultScholarshipsPageData.faqs}
        />
      </div>
    </>
  );
}
