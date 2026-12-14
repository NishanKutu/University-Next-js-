import cloudinary from "../config/cloudinary.js";
import MediaAsset from "../models/MediaAsset.js";

// GET /api/media -> List all uploaded Cloudinary assets for Admin Media Library
export async function listMediaAssets(req, res, next) {
  try {
    const { folder } = req.query;
    const filter = folder && folder !== "all" ? { folder } : {};

    const assets = await MediaAsset.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, count: assets.length, data: assets });
  } catch (error) {
    next(error);
  }
}

// DELETE /api/media/:id -> Deletes asset from both Cloudinary and MongoDB
export async function deleteMediaAsset(req, res, next) {
  try {
    const asset = await MediaAsset.findById(req.params.id);
    if (!asset) {
      return res
        .status(404)
        .json({ success: false, message: "Media asset not found" });
    }

    if (asset.publicId) {
      await cloudinary.uploader.destroy(asset.publicId).catch(() => null);
    }

    await asset.deleteOne();
    res.json({ success: true, message: "Media asset deleted" });
  } catch (error) {
    next(error);
  }
}
