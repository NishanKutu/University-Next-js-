import { fetchHomePageData } from "@/api/homePageApi";
import { getServerApiBaseUrl } from "@/lib/authSession";
import { buildJsonLd, buildPageMetadata, fetchSeoContext } from "@/lib/seo";
import {
  defaultTornadoItems,
  normalizeEventHref,
} from "@/lib/eventsFallbackData";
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

const API_BASE_URL = getServerApiBaseUrl();

async function getEventsPageData() {
  try {
    const res = await fetch(`${API_BASE_URL}/pages/events`, {
      cache: "no-store",
    });
    if (!res.ok) return {};
    const json = await res.json();
    return json?.data || json || {};
  } catch {
    return {};
  }
}

// async function getHomeData() {
//   try {
//     const res = await fetchHomePageData();
//     return res?.data || res || {};
//   } catch {
//     return {};
//   }
// }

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

const COURSE_LEVEL_ORDER = [
  "Diploma / Foundation",
  "Undergraduate",
  "Postgraduate",
];
const COURSE_CARD_ACCENTS = ["rose", "amber", "emerald", "sky"];

function slugifyCourse(value = "") {
  return String(value)
    .toLowerCase()
    .trim()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function buildHomeCourseLevels(courses) {
  const groups = new Map();
  let cardCount = 0;

  courses.forEach((course, idx) => {
    if (!course || !String(course.title || "").trim()) return;
    const levelLabel =
      String(course.level || "Undergraduate").trim() || "Undergraduate";
    const deptLabel =
      String(course.department || course.school || "General").trim() ||
      "General";

    if (!groups.has(levelLabel)) groups.set(levelLabel, new Map());
    const streams = groups.get(levelLabel);
    if (!streams.has(deptLabel)) streams.set(deptLabel, []);

    const key =
      String(course.slug || course.id || "").trim() ||
      slugifyCourse(course.title);

    streams.get(deptLabel).push({
      id: course.id || `course-${idx}`,
      prefix: String(course.code || "").trim(),
      title: String(course.title).trim(),
      subtitle: String(course.duration || course.awardingBody || "").trim(),
      accentColor: COURSE_CARD_ACCENTS[cardCount % COURSE_CARD_ACCENTS.length],
      slug: key ? `/courses?course=${encodeURIComponent(key)}` : "/courses",
    });
    cardCount += 1;
  });

  const levelLabels = Array.from(groups.keys()).sort((a, b) => {
    const ai = COURSE_LEVEL_ORDER.indexOf(a);
    const bi = COURSE_LEVEL_ORDER.indexOf(b);
    return (
      (ai === -1 ? COURSE_LEVEL_ORDER.length : ai) -
      (bi === -1 ? COURSE_LEVEL_ORDER.length : bi)
    );
  });

  return levelLabels.map((label) => ({
    id: slugifyCourse(label) || "level",
    label,
    streams: Array.from(groups.get(label).entries()).map(
      ([streamLabel, cards], sIdx) => ({
        id: `${slugifyCourse(label)}-${slugifyCourse(streamLabel) || sIdx}`,
        label: streamLabel,
        courses: cards,
      }),
    ),
  }));
}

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
  const [data, eventsData, coursesData, seoContext] = await Promise.all([
    getHomeData(),
    getEventsPageData(),
    getCoursesPageData(),
    fetchSeoContext("home"),
  ]);

  const rawCourses = Array.isArray(coursesData?.courses)
    ? coursesData.courses
    : [];
  const cmsCourses = rawCourses.filter(
    (item) => item && item.enabled !== false,
  );
  const cmsCourseLevels = buildHomeCourseLevels(cmsCourses);
  const courseData =
    cmsCourseLevels.length > 0
      ? {
          ...(data?.courses || defaultCourseData),
          levels: cmsCourseLevels,
        }
      : data?.courses || defaultCourseData;

  const rawEvents = Array.isArray(eventsData?.items) ? eventsData.items : [];
  const sourceEvents = (
    rawEvents.length > 0 ? rawEvents : defaultTornadoItems
  ).filter((item) => item && item.enabled !== false);

  const cmsEvents = sourceEvents
    .map((item, idx) => ({
      id: item.id || `event-${idx}`,
      date: item.date || "",
      category: item.category || "Campus Life",
      title: String(item.title || "").trim(),
      excerpt: item.excerpt || "",
      image: item.image || "",
      slug: normalizeEventHref(item.slug),
      featured: Boolean(item.featured),
    }))
    .filter((item) => item.title);

  const orbitData =
    cmsEvents.length > 0
      ? {
          ...(data?.orbit || defaultOrbitData),
          posts: cmsEvents.slice(0, 5).map((item) => ({
            ...item,
            orbitTag: item.category,
          })),
        }
      : data?.orbit || defaultOrbitData;

  const newsEventsData =
    cmsEvents.length > 0
      ? {
          ...(data?.newsEvents || defaultNewsEventsData),
          items: cmsEvents.slice(0, 7),
        }
      : data?.newsEvents || defaultNewsEventsData;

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
      <CampusOrbitSection orbitData={orbitData} />
      <OurCourseSection courseData={courseData} />
      <JoinUsSection joinUsData={data?.joinUs || defaultJoinUsData} />
      <PartnerSection partnerData={data?.partners || defaultPartnerData} />
      <ScholarshipSection
        scholarshipData={data?.scholarships || defaultScholarshipData}
      />
      <ScholarshipStoriesSection
        storiesData={data?.stories || defaultStoriesData}
      />
      <NewsEventsSection newsEventsData={newsEventsData} />
    </>
  );
}
