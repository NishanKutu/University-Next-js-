import Link from "next/link";
import {
  SunMedium,
  MapPin,
  Mail,
  Phone,
  GraduationCap,
  BookOpen,
  LayoutDashboard,
  ArrowUpRight,
  Orbit,
  Globe,
} from "lucide-react";

export const defaultFooterData = {
  brandName: "Academic",
  brandHighlight: "Portal",
  tagline:
    "Empowering learners across disciplines with research-driven teaching, global academic partnerships, and accessible merit scholarships.",
  address: "Main Academic Campus",
  email: "admissions@institution.edu",
  phone: "+977 01-0000000",
  exploreLinks: [
    { label: "Overview", href: "/" },
    { label: "Courses & Programmes", href: "/courses" },
    { label: "Scholarship Programmes", href: "/scholarship-programs" },
    { label: "Events & Campus News", href: "/events" },
    { label: "Admissions & Contact", href: "/contact" },
  ],
  portalLinks: [
    { label: "Student Portal", href: "/login?role=student", role: "student" },
    { label: "Faculty Portal", href: "/login?role=faculty", role: "faculty" },
    {
      label: "Administrator CMS",
      href: "/login?role=admin",
      role: "admin",
    },
    { label: "Apply for Upcoming Intake", href: "/contact", role: "public" },
  ],
};

function splitBrand(fullName = "Academic Portal") {
  const parts = String(fullName || "Academic Portal")
    .trim()
    .split(/\s+/);
  if (parts.length <= 1) {
    return { brandName: parts[0] || "Academic", brandHighlight: "" };
  }
  const brandHighlight = parts.pop();
  return { brandName: parts.join(" "), brandHighlight };
}

export function Footer({ settings = {}, footerData }) {
  const accentColor = settings?.theme?.accentColor || "#f59e0b";
  const logoUrl = settings?.logoUrl || "";

  const parsedName = settings?.institutionName
    ? splitBrand(settings.institutionName)
    : null;

  const brandName =
    footerData?.brandName ||
    parsedName?.brandName ||
    defaultFooterData.brandName;
  const brandHighlight =
    footerData?.brandHighlight ??
    parsedName?.brandHighlight ??
    defaultFooterData.brandHighlight;

  const tagline =
    footerData?.tagline || settings?.tagline || defaultFooterData.tagline;
  const address =
    footerData?.address ||
    settings?.contactSummary?.campusAddress ||
    defaultFooterData.address;
  const email =
    footerData?.email ||
    settings?.contactSummary?.primaryEmail ||
    defaultFooterData.email;
  const phone =
    footerData?.phone ||
    settings?.contactSummary?.primaryPhone ||
    defaultFooterData.phone;

  const primaryFooterCol =
    Array.isArray(settings?.footerColumns) && settings.footerColumns.length > 0
      ? settings.footerColumns[0]
      : null;

  const exploreHeading = primaryFooterCol?.title || "Explore";
  const exploreLinks =
    Array.isArray(footerData?.exploreLinks) &&
    footerData.exploreLinks.length > 0
      ? footerData.exploreLinks
      : Array.isArray(primaryFooterCol?.links) &&
          primaryFooterCol.links.length > 0
        ? primaryFooterCol.links
        : defaultFooterData.exploreLinks;

  const portalLinks =
    Array.isArray(footerData?.portalLinks) && footerData.portalLinks.length > 0
      ? footerData.portalLinks
      : defaultFooterData.portalLinks;

  const socialLinks = Array.isArray(settings?.socialLinks)
    ? settings.socialLinks.filter((s) => s?.platform && s?.url)
    : [];

  return (
    <footer className="relative z-20 overflow-hidden bg-transparent pt-8">
      {/* Top Horizon Border with Glowing Accent Node */}
      <div
        aria-hidden="true"
        className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"
      >
        <div
          className="h-px w-full"
          style={{
            background: `linear-gradient(to right, transparent, ${accentColor}66, transparent)`,
          }}
        />
        <span
          className="absolute top-1/2 left-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{
            backgroundColor: accentColor,
            boxShadow: `0 0 12px ${accentColor}`,
          }}
        />
      </div>

      {/* Main Transparent Footer Grid */}
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-12 lg:px-8">
        {/* Column 1: Brand & Contact Info (5 cols) */}
        <div className="space-y-4 md:col-span-5">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 transition hover:opacity-90"
          >
            {logoUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={logoUrl}
                alt={`${brandName} ${brandHighlight}`.trim()}
                className="h-8 w-8 rounded-full object-contain"
              />
            ) : (
              <div
                className="flex h-8 w-8 items-center justify-center rounded-full text-slate-950 shadow-sm"
                style={{ backgroundColor: accentColor }}
              >
                <SunMedium className="h-4 w-4" />
              </div>
            )}
            <span className="text-base font-bold tracking-tight text-foreground">
              {brandName}{" "}
              {brandHighlight && (
                <span style={{ color: accentColor }}>{brandHighlight}</span>
              )}
            </span>
          </Link>

          <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
            {tagline}
          </p>

          <ul className="space-y-2 pt-1 text-xs text-muted-foreground">
            {address && (
              <li className="flex items-center gap-2">
                <MapPin
                  className="h-3.5 w-3.5 shrink-0"
                  style={{ color: accentColor }}
                />
                <span>{address}</span>
              </li>
            )}
            {email && (
              <li className="flex items-center gap-2">
                <Mail
                  className="h-3.5 w-3.5 shrink-0"
                  style={{ color: accentColor }}
                />
                <a
                  href={`mailto:${email}`}
                  className="transition-colors hover:text-foreground"
                >
                  {email}
                </a>
              </li>
            )}
            {phone && (
              <li className="flex items-center gap-2">
                <Phone
                  className="h-3.5 w-3.5 shrink-0"
                  style={{ color: accentColor }}
                />
                <a
                  href={`tel:${phone.replace(/\s+/g, "")}`}
                  className="transition-colors hover:text-foreground"
                >
                  {phone}
                </a>
              </li>
            )}
          </ul>

          {/* Social Links Pills */}
          {socialLinks.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {socialLinks.map((social, idx) => (
                <a
                  key={idx}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-full border border-border/70 bg-background/50 px-3 py-1 text-[11px] font-medium text-muted-foreground transition hover:text-foreground"
                >
                  <Globe className="h-3 w-3" style={{ color: accentColor }} />
                  <span>{social.platform}</span>
                </a>
              ))}
            </div>
          )}
        </div>

        {/* Column 2: Explore Public Pages (3 cols) */}
        <div className="space-y-3 text-sm md:col-span-3">
          <p className="flex items-center gap-1.5 text-xs font-bold tracking-widest text-foreground uppercase">
            <Orbit className="h-3.5 w-3.5" style={{ color: accentColor }} />
            <span>{exploreHeading}</span>
          </p>
          <ul className="space-y-2.5 text-muted-foreground">
            {exploreLinks.map((item, idx) => (
              <li key={idx}>
                <Link
                  href={item.href || "/"}
                  className="inline-flex items-center gap-1 transition-colors hover:text-foreground"
                >
                  <span>{item.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Column 3: Institutional Role Portals (4 cols) */}
        <div className="space-y-3 text-sm md:col-span-4">
          <p className="text-xs font-bold tracking-widest text-foreground uppercase">
            Institutional Portals
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-1">
            {portalLinks.map((portal, idx) => {
              const Icon =
                portal.role === "student"
                  ? GraduationCap
                  : portal.role === "faculty"
                    ? BookOpen
                    : portal.role === "admin"
                      ? LayoutDashboard
                      : ArrowUpRight;

              return (
                <Link
                  key={idx}
                  href={portal.href || "/login"}
                  className="group flex items-center justify-between rounded-xl border border-border/60 bg-background/40 px-3.5 py-2 text-xs font-medium text-muted-foreground backdrop-blur-xs transition-all hover:bg-accent/50 hover:text-foreground"
                >
                  <span className="flex items-center gap-2">
                    <Icon
                      className="h-3.5 w-3.5"
                      style={{ color: accentColor }}
                    />
                    <span>{portal.label}</span>
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 opacity-50 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Transparent Copyright Bar */}
      <div className="border-t border-border/40">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-muted-foreground sm:flex-row sm:px-6 lg:px-8">
          <p>
            © {new Date().getFullYear()} {brandName} {brandHighlight}. All
            rights reserved.
          </p>
          <div className="flex items-center gap-5">
            <Link
              href="/contact"
              className="transition-colors hover:text-foreground"
            >
              Admissions Policy
            </Link>
            <Link
              href="/scholarship-programs"
              className="transition-colors hover:text-foreground"
            >
              Financial Aid Charter
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
