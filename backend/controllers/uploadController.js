import cloudinary from "../config/cloudinary.js";
import MediaAsset from "../models/MediaAsset.js";

function uploadBufferToCloudinary(fileBuffer, folder) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: folder || "university_cms/general",
        resource_type: "image",
        transformation: [{ quality: "auto", fetch_format: "auto" }],
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      },
    );
    stream.end(fileBuffer);
  });
}

// POST /api/upload -> Streams Multer memory buffer directly to Cloudinary & logs to MediaAsset
export async function uploadImage(req, res, next) {
  try {
    if (!req.file) {
      return res
        .status(400)
        .json({ success: false, message: "No image file provided" });
    }

    if (
      !process.env.CLOUDINARY_CLOUD_NAME ||
      !process.env.CLOUDINARY_API_KEY ||
      !process.env.CLOUDINARY_API_SECRET
    ) {
      return res.status(500).json({
        success: false,
        message:
          "Cloudinary .env keys are missing (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET).",
      });
    }

    const folder =
      req.body?.folder || req.query?.folder || "university_cms/uploads";

    const result = await uploadBufferToCloudinary(req.file.buffer, folder);

    const savedAsset = await MediaAsset.findOneAndUpdate(
      { publicId: result.public_id },
      {
        url: result.secure_url,
        publicId: result.public_id,
        folder,
        originalName: req.file.originalname || "",
        format: result.format || "",
        bytes: result.bytes || 0,
        width: result.width || 0,
        height: result.height || 0,
        uploadedBy: req.user?.email || "admin",
      },
      { upsert: true, new: true },
    );

    res.status(201).json({
      success: true,
      url: result.secure_url,
      secure_url: result.secure_url,
      public_id: result.public_id,
      width: result.width,
      height: result.height,
      asset: savedAsset,
    });
  } catch (error) {
    next(error);
  }
}
