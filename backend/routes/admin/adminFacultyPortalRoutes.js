import express from "express";
import { protect, authorizeRoles } from "../../middleware/authMiddleware.js";
import PageContent from "../../models/PageContent.js";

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

export default router;
