import { fetchHomePageData } from "@/api/homePageApi";
import { buildJsonLd, buildPageMetadata, fetchSeoContext } from "@/lib/seo";
import HeroSection, { defaultHeroData } from "@/components/home/HeroSection";
import CampusOrbitSection, {
  defaultOrbitData,
} from "@/components/home/CampusOrbitSection";
import OurCourseSection, {
  defaultCourseData,
} from "@/components/home/OurCourseSection";
import JoinUsSection, {
  defaultJoinUsData,
} from "@/components/home/JoinUsSection";
import PartnerSection, {
  defaultPartnerData,
} from "@/components/home/PartnerSection";
import ScholarshipSection, {
  defaultScholarshipData,
} from "@/components/home/ScholarshipSection";
import ScholarshipStoriesSection, {
  defaultStoriesData,
} from "@/components/home/ScholarshipStoriesSection";
import NewsEventsSection, {
  defaultNewsEventsData,
} from "@/components/home/NewsEventsSection";

export const dynamic = "force-dynamic";
export const revalidate = 0;

// async function getHomeData() {
//   try {
//     const res = await fetchHomePageData();
//     return res?.data || res || {};
//   } catch {
//     return {};
//   }
// }

async function getHomeData() {
  try {
    const res = await fetchHomePageData();
    return res?.data || res || {};
  } catch (err) {
    console.error("getHomeData failed:", err);
    return {};
  }
}

export async function generateMetadata() {
  return buildPageMetadata("home", {
    path: "/",
  });
}

export default async function HomePage() {
  const [data, seoContext] = await Promise.all([
    getHomeData(),
    fetchSeoContext("home"),
  ]);

  const jsonLd = buildJsonLd(
    { ...seoContext.pageSeo, ...(data?.seo || {}) },
    {},
    seoContext.settings,
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <HeroSection heroData={data?.hero || defaultHeroData} />
      <CampusOrbitSection orbitData={data?.orbit || defaultOrbitData} />
      <OurCourseSection courseData={data?.courses || defaultCourseData} />
      <JoinUsSection joinUsData={data?.joinUs || defaultJoinUsData} />
      <PartnerSection partnerData={data?.partners || defaultPartnerData} />
      <ScholarshipSection
        scholarshipData={data?.scholarships || defaultScholarshipData}
      />
      <ScholarshipStoriesSection
        storiesData={data?.stories || defaultStoriesData}
      />
      <NewsEventsSection
        newsEventsData={data?.newsEvents || defaultNewsEventsData}
      />
    </>
  );
}
