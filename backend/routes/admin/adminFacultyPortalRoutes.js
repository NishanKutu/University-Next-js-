import express from "express";
import { protect, authorizeRoles } from "../../middleware/authMiddleware.js";
import PageContent from "../../models/PageContent.js";
import SiteSettings from "../../models/SiteSettings.js";

const DEFAULT_SECTIONS = ["Section A", "Section B", "Section C", "Section D"];

const router = express.Router();

router.use(protect, authorizeRoles("admin", "Super Admin"));

// GET /api/admin/faculty-portal/cms
router.get("/cms", async (req, res, next) => {
  try {
    const doc = await PageContent.findOne({ slug: "faculty-portal" });
    res.json({
      success: true,
      data: doc?.data || {},
    });
  } catch (error) {
    next(error);
  }
});

// PUT /api/admin/faculty-portal/cms
router.put("/cms", async (req, res, next) => {
  try {
    const { data } = req.body || {};
    if (!data || typeof data !== "object") {
      return res
        .status(400)
        .json({ success: false, message: "Invalid CMS data payload." });
    }

    const updated = await PageContent.findOneAndUpdate(
      { slug: "faculty-portal" },
      {
        $set: {
          title: "Faculty Portal",
          data,
          updatedBy: req.user?.email || "admin",
        },
      },
      { upsert: true, new: true },
    );

    res.json({
      success: true,
      message: "Faculty Portal CMS configuration saved.",
      data: updated.data,
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/admin/faculty-portal/sections
router.get("/sections", async (_req, res, next) => {
  try {
    const settings = await SiteSettings.findOne({ key: "global" }).select(
      "academicSections",
    );
    const sections =
      Array.isArray(settings?.academicSections) &&
      settings.academicSections.length > 0
        ? settings.academicSections
        : DEFAULT_SECTIONS;

    res.json({ success: true, data: sections });
  } catch (error) {
    next(error);
  }
});

// PUT /api/admin/faculty-portal/sections
router.put("/sections", async (req, res, next) => {
  try {
    const raw = req.body?.sections;
    if (!Array.isArray(raw)) {
      return res.status(400).json({
        success: false,
        message: "Sections must be provided as an array of names.",
      });
    }

    const seen = new Set();
    const cleaned = [];
    for (const item of raw) {
      const name = String(item || "").trim();
      const key = name.toLowerCase();
      if (!name || seen.has(key)) continue;
      seen.add(key);
      cleaned.push(name);
    }

    const updated = await SiteSettings.findOneAndUpdate(
      { key: "global" },
      {
        $set: {
          academicSections: cleaned,
          updatedBy: req.user?.email || "admin",
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );

    res.json({
      success: true,
      message: "Academic sections updated successfully.",
      data: updated.academicSections,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
