import PageContent from "../models/PageContent.js";

function normalizeSeoPayload(rawSeo = {}) {
  if (!rawSeo || typeof rawSeo !== "object") return undefined;

  const keywords = Array.isArray(rawSeo.keywords)
    ? rawSeo.keywords.map((k) => String(k).trim()).filter(Boolean)
    : typeof rawSeo.keywords === "string"
      ? rawSeo.keywords
          .split(",")
          .map((k) => k.trim())
          .filter(Boolean)
      : undefined;

  const clean = {};
  if (typeof rawSeo.metaTitle === "string")
    clean.metaTitle = rawSeo.metaTitle.trim();
  if (typeof rawSeo.metaDescription === "string")
    clean.metaDescription = rawSeo.metaDescription.trim();
  if (keywords !== undefined) clean.keywords = keywords;
  if (typeof rawSeo.canonicalUrl === "string")
    clean.canonicalUrl = rawSeo.canonicalUrl.trim();
  if (typeof rawSeo.ogImageUrl === "string")
    clean.ogImageUrl = rawSeo.ogImageUrl.trim();
  if (typeof rawSeo.noIndex === "boolean") clean.noIndex = rawSeo.noIndex;

  return clean;
}

// GET /api/pages -> Summary list of all CMS pages for Admin Dashboard
export async function getAllPages(req, res, next) {
  try {
    const pages = await PageContent.find({})
      .select("slug title seo updatedAt updatedBy")
      .sort({ slug: 1 });

    res.json({ success: true, data: pages });
  } catch (error) {
    next(error);
  }
}

// GET /api/pages/:slug -> Returns stored page data & per-page SEO metadata
export async function getPageBySlug(req, res, next) {
  try {
    const slug = String(req.params.slug || "")
      .toLowerCase()
      .trim();
    const doc = await PageContent.findOne({ slug });

    if (!doc) {
      return res.json({ success: true, slug, seo: {}, data: {} });
    }

    res.json({
      success: true,
      slug: doc.slug,
      title: doc.title,
      seo: doc.seo || {},
      updatedAt: doc.updatedAt,
      data: doc.data || {},
    });
  } catch (error) {
    next(error);
  }
}

// PUT /api/pages/:slug -> Upserts full page JSON payload & optional SEO metadata
export async function upsertPageBySlug(req, res, next) {
  try {
    const slug = String(req.params.slug || "")
      .toLowerCase()
      .trim();
    if (!slug) {
      return res
        .status(400)
        .json({ success: false, message: "Page slug is required" });
    }

    const body = req.body && typeof req.body === "object" ? req.body : {};

    // Supports raw body ({ hero, ... }), wrapped ({ data: { ... } }), or ({ data, seo })
    const payload =
      body.data &&
      typeof body.data === "object" &&
      Object.keys(body).every((k) => k === "data" || k === "seo")
        ? body.data
        : body;

    const incomingSeo = normalizeSeoPayload(body.seo || payload?.seo);

    const updateFields = {
      slug,
      title: `${slug.charAt(0).toUpperCase()}${slug.slice(1)} Page`,
      data: payload || {},
      updatedBy: req.user?.email || "admin",
    };

    if (incomingSeo) {
      updateFields.seo = incomingSeo;
    }

    const updated = await PageContent.findOneAndUpdate({ slug }, updateFields, {
      new: true,
      upsert: true,
      setDefaultsOnInsert: true,
    });

    res.json({
      success: true,
      message: `${slug} page published successfully`,
      slug: updated.slug,
      seo: updated.seo || {},
      updatedAt: updated.updatedAt,
      data: updated.data,
    });
  } catch (error) {
    next(error);
  }
}
