import PageContent from "../models/PageContent.js";
import Inquiry from "../models/Inquiry.js";
import Application from "../models/Application.js";
import User from "../models/User.js";
import MediaAsset from "../models/MediaAsset.js";
import AuditLog from "../models/AuditLog.js";

// GET /api/dashboard/stats
export async function getDashboardStats(req, res, next) {
  try {
    const [
      pagesCount,
      totalInquiries,
      newInquiries,
      totalApplications,
      pendingApplications,
      activeAdmins,
      mediaCount,
      recentLogs,
      pages,
    ] = await Promise.all([
      PageContent.countDocuments(),
      Inquiry.countDocuments(),
      Inquiry.countDocuments({ status: { $in: ["new", "New"] } }),
      Application.countDocuments(),
      Application.countDocuments({
        status: { $in: ["submitted", "under_review"] },
      }),
      User.countDocuments({ active: true }),
      MediaAsset.countDocuments(),
      AuditLog.find({}).sort({ createdAt: -1 }).limit(8),
      PageContent.find({})
        .select("slug title updatedAt updatedBy")
        .sort({ slug: 1 }),
    ]);

    res.json({
      success: true,
      data: {
        counts: {
          pagesCount,
          totalInquiries,
          newInquiries,
          totalApplications,
          pendingApplications,
          activeAdmins,
          mediaCount,
        },
        pages,
        recentLogs,
      },
    });
  } catch (error) {
    next(error);
  }
}
