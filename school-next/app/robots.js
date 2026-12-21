export default function robots() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/admin",
        "/admin/",
        "/faculty",
        "/faculty/",
        "/student",
        "/student/",
        "/login",
        "/signup",
      ],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
