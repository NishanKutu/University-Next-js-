import { notFound } from "next/navigation";
import { buildJsonLd, buildPageMetadata, fetchSeoContext } from "@/lib/seo";
import EventDetailView, {
  defaultEventDetailFallback,
} from "@/components/events/EventDetailView";
import { defaultTornadoItems } from "@/lib/eventsFallbackData";

const RAW_API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
const API_BASE_URL = RAW_API_BASE.endsWith("/api")
  ? RAW_API_BASE
  : `${RAW_API_BASE}/api`;

function normalizeSlug(slugOrPath = "") {
  return String(slugOrPath)
    .replace(/^\/?events\//, "")
    .replace(/^\/+|\/+$/g, "");
}

async function getAllCmsEvents() {
  try {
    const res = await fetch(`${API_BASE_URL}/pages/events`, {
      cache: "no-store",
    });
    if (res.ok) {
      const json = await res.json();
      const items = json?.data?.items;
      if (Array.isArray(items) && items.length > 0) {
        return items;
      }
    }
  } catch {
    // Fallback to static pool if backend offline
  }
  return defaultTornadoItems;
}

async function getEventBySlug(slug, settings = {}) {
  const cleanSlug = normalizeSlug(slug);
  const institutionName = settings?.institutionName || "our campus";
  const pool = await getAllCmsEvents();

  const matched = pool.find((item) => normalizeSlug(item.slug) === cleanSlug);

  if (!matched) return null;

  return {
    ...defaultEventDetailFallback,
    ...matched,
    slug: cleanSlug,
    content: matched.content || [
      matched.excerpt,
      `Hosted at ${institutionName}, this milestone brought together students, faculty mentors, and guest industry panelists for hands-on collaboration, live demonstrations, and campus-wide camaraderie.`,
      "Participants showcased original projects, competed in team challenges, and earned recognition across academic and co-curricular leadership tracks.",
    ],
  };
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const { settings } = await fetchSeoContext("events");
  const event = await getEventBySlug(slug, settings);

  if (!event) {
    return buildPageMetadata(null, {
      title: "Event Not Found",
      path: `/events/${slug}`,
    });
  }

  return buildPageMetadata(event?.seo, {
    title: `${event.title} | Events`,
    description: event.excerpt,
    ogImage: event.image,
    path: `/events/${normalizeSlug(slug)}`,
  });
}

export default async function EventDetailPage({ params }) {
  const { slug } = await params;
  const { settings } = await fetchSeoContext("events");
  const event = await getEventBySlug(slug, settings);

  if (!event) {
    notFound();
  }

  const cleanSlug = normalizeSlug(slug);
  const allEvents = await getAllCmsEvents();
  const relatedEvents = allEvents.filter(
    (item) => normalizeSlug(item.slug) !== cleanSlug,
  );

  const institutionName = settings?.institutionName || "Academic Portal";

  const jsonLd = buildJsonLd(
    event?.seo,
    {
      "@type": "Event",
      name: event.title,
      description: event.excerpt,
      startDate: event.date,
      image: event.image,
      location: {
        "@type": "Place",
        name: event.venue || `${institutionName} Main Campus`,
      },
    },
    settings,
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <EventDetailView event={event} relatedEvents={relatedEvents} />
    </>
  );
}
