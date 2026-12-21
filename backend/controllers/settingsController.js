import SiteSettings from "../models/SiteSettings.js";
import AuditLog from "../models/AuditLog.js";

// GET /api/settings -> Fetch global site settings (creates default doc on first call)
export async function getSiteSettings(req, res, next) {
  try {
    let settings = await SiteSettings.findOne({ key: "global" });

    if (!settings) {
      settings = await SiteSettings.create({
        key: "global",
        navigationLinks: [
          { label: "Overview", href: "/" },
          { label: "Scholarships", href: "/scholarship-programs" },
          { label: "Events & News", href: "/events" },
          { label: "Contact", href: "/contact" },
          { label: "Courses", href: "/courses" },
        ],
      });
    }

    res.json({ success: true, data: settings });
  } catch (error) {
    next(error);
  }
}

// PUT /api/settings -> Update global branding, theme, navigation, footer & SEO
export async function updateSiteSettings(req, res, next) {
  try {
    const body = req.body && typeof req.body === "object" ? req.body : {};
    const payload = {
      key: "global",
      updatedBy: req.user?.email || "admin",
    };

    const stringFields = [
      "institutionName",
      "shortName",
      "tagline",
      "logoUrl",
      "faviconUrl",
    ];
    for (const field of stringFields) {
      if (typeof body[field] === "string") {
        payload[field] = body[field].trim();
      }
    }

    if (body.theme && typeof body.theme === "object") {
      payload.theme = {
        ...(typeof body.theme.accentColor === "string"
          ? { accentColor: body.theme.accentColor.trim() }
          : {}),
        ...(typeof body.theme.fontFamily === "string"
          ? { fontFamily: body.theme.fontFamily.trim() }
          : {}),
        ...(typeof body.theme.defaultMode === "string"
          ? { defaultMode: body.theme.defaultMode.trim() }
          : {}),
      };
    }

    if (body.contactSummary && typeof body.contactSummary === "object") {
      payload.contactSummary = {
        ...(typeof body.contactSummary.primaryEmail === "string"
          ? { primaryEmail: body.contactSummary.primaryEmail.trim() }
          : {}),
        ...(typeof body.contactSummary.primaryPhone === "string"
          ? { primaryPhone: body.contactSummary.primaryPhone.trim() }
          : {}),
        ...(typeof body.contactSummary.campusAddress === "string"
          ? { campusAddress: body.contactSummary.campusAddress.trim() }
          : {}),
      };
    }

    if (Array.isArray(body.socialLinks)) {
      payload.socialLinks = body.socialLinks
        .filter((item) => item && typeof item === "object")
        .map((item) => ({
          platform: String(item.platform || "").trim(),
          url: String(item.url || "").trim(),
        }));
    }

    if (Array.isArray(body.navigationLinks)) {
      payload.navigationLinks = body.navigationLinks
        .filter((item) => item && typeof item === "object")
        .map((item) => ({
          label: String(item.label || "").trim(),
          href: String(item.href || "").trim(),
        }));
    }

    if (Array.isArray(body.academicSections)) {
      const unique = new Set();
      for (const s of body.academicSections) {
        const clean = String(s || "").trim();
        if (clean) unique.add(clean);
      }
      payload.academicSections = Array.from(unique);
    }

    if (Array.isArray(body.footerColumns)) {
      payload.footerColumns = body.footerColumns;
    }

    if (body.seo && typeof body.seo === "object") {
      payload.seo = {
        ...(typeof body.seo.metaTitle === "string"
          ? { metaTitle: body.seo.metaTitle.trim() }
          : {}),
        ...(typeof body.seo.metaDescription === "string"
          ? { metaDescription: body.seo.metaDescription.trim() }
          : {}),
        ...(typeof body.seo.ogImageUrl === "string"
          ? { ogImageUrl: body.seo.ogImageUrl.trim() }
          : {}),
      };
    }

    const updated = await SiteSettings.findOneAndUpdate(
      { key: "global" },
      { $set: payload },
      {
        new: true,
        upsert: true,
        setDefaultsOnInsert: true,
        runValidators: true,
      },
    );

    await AuditLog.create({
      actorEmail: req.user?.email || "admin",
      action: "UPDATE_SETTINGS",
      resourceType: "SiteSettings",
      resourceId: "global",
      summary: `Updated global branding & site settings (${updated.institutionName})`,
    });

    res.json({
      success: true,
      message: "Global settings saved successfully",
      data: updated,
    });
  } catch (error) {
    next(error);
  }
}
