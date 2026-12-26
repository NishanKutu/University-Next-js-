// Normalizes an event slug or path into a /events/<slug> detail link.
export function normalizeEventHref(slug) {
  const raw = String(slug || "").trim();
  if (!raw) return "/events";
  if (/^https?:\/\//i.test(raw) || raw.startsWith("/")) return raw;
  const clean = raw.replace(/^events\//i, "").replace(/^\/+|\/+$/g, "");
  return clean ? `/events/${clean}` : "/events";
}

export const defaultEventsHeroData = {
  eyebrow: "Campus Chronicles & Dispatch",
  titleHighlight: "Discover",
  titleMain: "news & events happening across our campus.",
  subtitle:
    "Our institution focuses on providing holistic education to students—learning not just from industry experts, but thriving through hackathons, research showcases, and student-led festivals.",
  primaryCtaLabel: "Explore Events Feed",
  primaryCtaTarget: "events-feed",
  secondaryCtaLabel: "Submit Event Proposal",
  secondaryCtaLink: "/contact",
  scrollHint: "Scroll to Enter the News Vortex",
  featuredStat: {
    value: "40+",
    label: "Annual Campus Events & Hackathons",
  },
  observatory: {
    badge: "Live Orbit",
    seasonTitle: "2026 Academic Season",
    tags: "Stories • Hackathons • Festivals",
    nextHighlightLabel: "Next Flagship",
    nextHighlightTitle: "Annual Tech & Research Symposium",
  },
};

export const defaultTornadoItems = [
  {
    id: "ne-1",
    date: "Jul 16, 2026",
    category: "Flagship Symposium",
    title: "Annual Innovation & Research Showcase 2026",
    excerpt:
      "Student teams and faculty researchers presented live software prototypes, sustainability models, and venture pitches before industry panelists.",
    image:
      "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=900&q=80",
    slug: "/events/annual-innovation-showcase-2026",
    featured: true,
    enabled: true,
  },
];

export const defaultEventsPageData = {
  hero: defaultEventsHeroData,
  items: defaultTornadoItems,
};
