const RAW_API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
const API_BASE_URL = RAW_API_BASE.endsWith("/api")
  ? RAW_API_BASE
  : `${RAW_API_BASE}/api`;

const STATIC_ROUTES = [
  { path: "/", changeFrequency: "daily", priority: 1.0 },
  { path: "/courses", changeFrequency: "weekly", priority: 0.9 },
  { path: "/scholarship-programs", changeFrequency: "weekly", priority: 0.8 },
  { path: "/events", changeFrequency: "daily", priority: 0.8 },
  { path: "/contact", changeFrequency: "monthly", priority: 0.7 },
];

export default async function sitemap() {
  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
  ).replace(/\/$/, "");
  const now = new Date();

  const urlMap = new Map(
    STATIC_ROUTES.map((route) => [
      route.path,
      {
        url: `${siteUrl}${route.path}`,
        lastModified: now,
        changeFrequency: route.changeFrequency,
        priority: route.priority,
      },
    ]),
  );

  try {
    const res = await fetch(`${API_BASE_URL}/pages/seo/sitemap`, {
      cache: "no-store",
    });
    if (res.ok) {
      const json = await res.json();
      const entries = Array.isArray(json?.data) ? json.data : [];
      for (const entry of entries) {
        if (!entry?.path) continue;
        urlMap.set(entry.path, {
          url: `${siteUrl}${entry.path}`,
          lastModified: entry.lastModified ? new Date(entry.lastModified) : now,
          changeFrequency: entry.path.startsWith("/events/")
            ? "weekly"
            : "daily",
          priority: entry.priority ?? 0.7,
        });
      }
    }
  } catch {
    // Fall back to static routes if Express API is offline during build
  }

  return Array.from(urlMap.values());
}
