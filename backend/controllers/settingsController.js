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
    const payload = { ...(req.body || {}) };
    delete payload._id;
    delete payload.key;

    const updated = await SiteSettings.findOneAndUpdate(
      { key: "global" },
      {
        ...payload,
        key: "global",
        updatedBy: req.user?.email || "admin",
      },
      {
        new: true,
        upsert: true,
        setDefaultsOnInsert: true,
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
