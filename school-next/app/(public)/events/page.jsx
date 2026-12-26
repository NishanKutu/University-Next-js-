import { buildJsonLd, buildPageMetadata, fetchSeoContext } from "@/lib/seo";
import EventsFeedClient from "@/components/events/EventsFeedClient";
import {
  defaultEventsHeroData,
  defaultTornadoItems,
} from "@/lib/eventsFallbackData";

const RAW_API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
const API_BASE_URL = RAW_API_BASE.endsWith("/api")
  ? RAW_API_BASE
  : `${RAW_API_BASE}/api`;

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

export async function generateMetadata() {
  return buildPageMetadata("events", {
    title: "Events & Campus News",
    description:
      "Discover upcoming symposiums, cultural festivals, research expos, and student chronicles across campus.",
    path: "/events",
  });
}

export default async function EventsPage() {
  const [data, seoContext] = await Promise.all([
    getEventsPageData(),
    fetchSeoContext("events"),
  ]);

  const jsonLd = buildJsonLd(
    { ...seoContext.pageSeo, ...(data?.seo || {}) },
    {},
    seoContext.settings,
  );

  const cmsItems = Array.isArray(data)
    ? data
    : Array.isArray(data?.items)
      ? data.items
      : [];

  const items = cmsItems.filter((item) => item && item.enabled !== false);

  const safeItems = items.length > 0 ? items : defaultTornadoItems;

  const heroData = data?.hero || defaultEventsHeroData;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <EventsFeedClient
        heroData={heroData}
        items={safeItems}
        itemsPerPage={data?.itemsPerPage || 7}
      />
    </>
  );
}
