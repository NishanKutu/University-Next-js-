const RAW_API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
const API_BASE_URL = RAW_API_BASE.endsWith("/api")
  ? RAW_API_BASE
  : `${RAW_API_BASE}/api`;

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

async function fetchJsonSafe(url) {
  try {
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) return {};
    return await res.json();
  } catch {
    return {};
  }
}

export async function fetchSeoContext(slug) {
  const [pageRes, settingsRes] = await Promise.all([
    slug ? fetchJsonSafe(`${API_BASE_URL}/pages/${slug}`) : Promise.resolve({}),
    fetchJsonSafe(`${API_BASE_URL}/settings`),
  ]);

  const pageSeo = pageRes?.seo || pageRes?.data?.seo || {};
  const settings = settingsRes?.data || settingsRes || {};
  return { pageSeo, settings };
}

export async function buildPageMetadata(slugOrSeo, fallback = {}) {
  let pageSeo = {};
  let settings = {};

  if (typeof slugOrSeo === "string") {
    const ctx = await fetchSeoContext(slugOrSeo);
    pageSeo = ctx.pageSeo;
    settings = ctx.settings;
  } else {
    pageSeo = slugOrSeo || {};
    const settingsRes = await fetchJsonSafe(`${API_BASE_URL}/settings`);
    settings = settingsRes?.data || settingsRes || {};
  }

  const globalSeo = settings?.seo || {};
  const institutionName = settings?.institutionName || "Academic Portal";

  const title =
    pageSeo.metaTitle ||
    fallback.title ||
    globalSeo.metaTitle ||
    `${institutionName} | Admissions & Programs`;

  const description =
    pageSeo.metaDescription ||
    fallback.description ||
    globalSeo.metaDescription ||
    "Explore accredited degree programs, merit scholarships, campus events, and admissions.";

  const ogImage =
    pageSeo.ogImageUrl ||
    pageSeo.ogImage ||
    fallback.ogImage ||
    globalSeo.ogImageUrl ||
    "";

  const routePath =
    fallback.path ||
    (slugOrSeo === "home"
      ? "/"
      : slugOrSeo === "scholarships"
        ? "/scholarship-programs"
        : typeof slugOrSeo === "string"
          ? `/${slugOrSeo}`
          : "/");

  const canonical = pageSeo.canonicalUrl || `${SITE_URL}${routePath}`;

  return {
    title: slugOrSeo === "home" ? { absolute: title } : title,
    description,
    keywords:
      Array.isArray(pageSeo.keywords) && pageSeo.keywords.length > 0
        ? pageSeo.keywords
        : undefined,
    alternates: { canonical },
    robots: pageSeo.noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true },
    openGraph: {
      title: pageSeo.ogTitle || title,
      description: pageSeo.ogDescription || description,
      url: canonical,
      siteName: institutionName,
      type: "website",
      images: ogImage ? [{ url: ogImage }] : undefined,
    },
    twitter: {
      card: ogImage ? "summary_large_image" : "summary",
      title: pageSeo.ogTitle || title,
      description: pageSeo.ogDescription || description,
      images: ogImage ? [ogImage] : undefined,
    },
  };
}

export function buildJsonLd(seo = {}, extra = {}, settings = {}) {
  const institutionName =
    settings?.institutionName || seo?.institutionName || "Academic Portal";

  return {
    "@context": "https://schema.org",
    "@type": seo?.schemaType || "EducationalOrganization",
    name: seo?.metaTitle || institutionName,
    description:
      seo?.metaDescription ||
      settings?.seo?.metaDescription ||
      settings?.tagline ||
      "",
    url: seo?.canonicalUrl || SITE_URL,
    ...(settings?.logoUrl ? { logo: settings.logoUrl } : {}),
    ...extra,
  };
}
