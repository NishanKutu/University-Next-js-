import cloudinary from "../config/cloudinary.js";
import MediaAsset from "../models/MediaAsset.js";
import Submission from "../models/student/Submission.js";
import Assignment from "../models/student/Assignment.js";

function uploadBufferToCloudinary(fileBuffer, options) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(options, (error, result) => {
      if (error) return reject(error);
      resolve(result);
    });
    stream.end(fileBuffer);
  });
}

function ensureCloudinaryConfigured(res) {
  if (
    !process.env.CLOUDINARY_CLOUD_NAME ||
    !process.env.CLOUDINARY_API_KEY ||
    !process.env.CLOUDINARY_API_SECRET
  ) {
    res.status(500).json({
      success: false,
      message:
        "Cloudinary .env keys are missing (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET).",
    });
    return false;
  }
  return true;
}

// POST /api/upload -> Streams safe raster image buffer to Cloudinary & logs to MediaAsset
export async function uploadImage(req, res, next) {
  try {
    if (!req.file) {
      return res
        .status(400)
        .json({ success: false, message: "No image file provided" });
    }

    if (!ensureCloudinaryConfigured(res)) return;

    const folder =
      req.body?.folder || req.query?.folder || "university_cms/uploads";

    const result = await uploadBufferToCloudinary(req.file.buffer, {
      folder,
      resource_type: "image",
      transformation: [{ quality: "auto", fetch_format: "auto" }],
    });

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

// POST /api/upload/document -> Streams PDF assignment/document buffer to Cloudinary as raw resource
export async function uploadDocument(req, res, next) {
  try {
    if (!req.file) {
      return res
        .status(400)
        .json({ success: false, message: "No PDF document provided" });
    }

    const pdfSignature = req.file.buffer?.subarray(0, 5).toString("ascii");
    if (pdfSignature !== "%PDF-") {
      return res.status(400).json({
        success: false,
        message: "Uploaded file is not a valid PDF document.",
      });
    }

    if (!ensureCloudinaryConfigured(res)) return;

    const roleFolder = req.portalRole || "documents";
    const folder =
      req.body?.folder || `university_cms/submissions/${roleFolder}`;

    const safeBaseName = String(req.file.originalname || "document")
      .replace(/\.pdf$/i, "")
      .replace(/[^a-zA-Z0-9_-]+/g, "_")
      .slice(0, 60);

    const result = await uploadBufferToCloudinary(req.file.buffer, {
      folder,
      resource_type: "raw",
      public_id: `${Date.now()}-${safeBaseName || "document"}.pdf`,
      use_filename: false,
      unique_filename: true,
    });

    const savedAsset = await MediaAsset.findOneAndUpdate(
      { publicId: result.public_id },
      {
        url: result.secure_url,
        publicId: result.public_id,
        folder,
        originalName: req.file.originalname || "document.pdf",
        format: "pdf",
        bytes: result.bytes || req.file.size || 0,
        width: 0,
        height: 0,
        uploadedBy: req.user?.email || "user",
      },
      { upsert: true, new: true },
    );

    res.status(201).json({
      success: true,
      url: result.secure_url,
      secure_url: result.secure_url,
      public_id: result.public_id,
      fileName: req.file.originalname || "document.pdf",
      asset: savedAsset,
    });
  } catch (error) {
    next(error);
  }
}

// POST /api/upload/announcement -> Streams announcement image or document to Cloudinary
// Images are uploaded as image resources (inline preview); PDF/Office/TXT files as raw resources.
export async function uploadAnnouncementAttachment(req, res, next) {
  try {
    if (!req.file) {
      return res
        .status(400)
        .json({ success: false, message: "No attachment file provided" });
    }

    const originalName = String(req.file.originalname || "attachment");
    const lowerName = originalName.toLowerCase();
    const isImage =
      (req.file.mimetype && req.file.mimetype.startsWith("image/")) ||
      /\.(jpe?g|png|webp|gif|avif)$/.test(lowerName);
    const isPdf =
      req.file.mimetype === "application/pdf" || lowerName.endsWith(".pdf");

    // Verify PDF signature when the file claims to be a PDF
    if (isPdf) {
      const pdfSignature = req.file.buffer?.subarray(0, 5).toString("ascii");
      if (pdfSignature !== "%PDF-") {
        return res.status(400).json({
          success: false,
          message: "Uploaded file is not a valid PDF document.",
        });
      }
    }

    if (!ensureCloudinaryConfigured(res)) return;

    const folder = req.body?.folder || "university_cms/announcements";
    const attachmentType = isImage ? "image" : isPdf ? "pdf" : "document";

    let result;
    if (isImage) {
      result = await uploadBufferToCloudinary(req.file.buffer, {
        folder,
        resource_type: "image",
        transformation: [{ quality: "auto", fetch_format: "auto" }],
      });
    } else {
      const safeBaseName = originalName
        .replace(/\.[^.]+$/, "")
        .replace(/[^a-zA-Z0-9_-]+/g, "_")
        .slice(0, 60);
      const extMatch = lowerName.match(/\.([a-z0-9]+)$/);
      const ext = extMatch ? extMatch[1] : isPdf ? "pdf" : "bin";
      result = await uploadBufferToCloudinary(req.file.buffer, {
        folder,
        resource_type: "raw",
        public_id: `${Date.now()}-${safeBaseName || "attachment"}.${ext}`,
        use_filename: false,
        unique_filename: true,
      });
    }

    const savedAsset = await MediaAsset.findOneAndUpdate(
      { publicId: result.public_id },
      {
        url: result.secure_url,
        publicId: result.public_id,
        folder,
        originalName,
        format: result.format || attachmentType,
        bytes: result.bytes || req.file.size || 0,
        width: result.width || 0,
        height: result.height || 0,
        uploadedBy: req.user?.email || "user",
      },
      { upsert: true, new: true },
    );

    res.status(201).json({
      success: true,
      url: result.secure_url,
      secure_url: result.secure_url,
      public_id: result.public_id,
      fileName: originalName,
      attachmentType,
      asset: savedAsset,
    });
  } catch (error) {
    next(error);
  }
}

function matchesDepartment(targetVal = "All", userVal = "") {
  const target = String(targetVal || "All")
    .trim()
    .toLowerCase();
  if (!target || target === "all" || target === "general") return true;
  const current = String(userVal || "")
    .trim()
    .toLowerCase();
  if (!current) return true;
  return current.includes(target) || target.includes(current);
}

function extractRawPublicIdFromUrl(url = "") {
  const match = String(url).match(/\/raw\/upload\/(?:v\d+\/)?([^?#]+)/);
  return match ? decodeURIComponent(match[1]) : "";
}

// GET /api/upload/submissions/:id/file -> Authorized inline PDF proxy via signed Cloudinary download URL
export async function viewSubmissionPdf(req, res, next) {
  try {
    const submission = await Submission.findById(req.params.id);
    if (!submission) {
      return res
        .status(404)
        .json({ success: false, message: "Submission not found." });
    }

    const role = req.portalRole;
    if (role === "student") {
      if (String(submission.studentId) !== String(req.user._id)) {
        return res.status(403).json({
          success: false,
          message: "You can only view your own assignment submissions.",
        });
      }
    } else if (role === "faculty") {
      const assignment = await Assignment.findById(submission.assignmentId);
      if (
        assignment &&
        !matchesDepartment(assignment.faculty, req.user.department)
      ) {
        return res.status(403).json({
          success: false,
          message: "You can only view submissions in your own department.",
        });
      }
    } else if (role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Not authorized to view this submission.",
      });
    }

    if (!ensureCloudinaryConfigured(res)) return;

    let publicId = submission.pdfPublicId || "";
    if (!publicId && submission.pdfUrl) {
      const asset = await MediaAsset.findOne({ url: submission.pdfUrl }).select(
        "publicId",
      );
      publicId = asset?.publicId || extractRawPublicIdFromUrl(submission.pdfUrl);
    }

    const candidateUrls = [];
    if (publicId) {
      const signedUrl = cloudinary.utils.private_download_url(publicId, "", {
        resource_type: "raw",
        type: "upload",
        expires_at: Math.floor(Date.now() / 1000) + 120,
      });
      candidateUrls.push(signedUrl);
    }
    if (submission.pdfUrl) {
      candidateUrls.push(submission.pdfUrl);
    }

    let upstreamRes = null;
    for (const candidate of candidateUrls) {
      const attempt = await fetch(candidate).catch(() => null);
      if (attempt && attempt.ok) {
        upstreamRes = attempt;
        break;
      }
    }

    if (!upstreamRes) {
      return res.status(502).json({
        success: false,
        message:
          "Unable to retrieve PDF from storage. Please verify Cloudinary PDF delivery settings or re-upload the file.",
      });
    }

    const arrayBuffer = await upstreamRes.arrayBuffer();
    const safeFileName = String(submission.fileName || "submission.pdf")
      .replace(/[^a-zA-Z0-9._-]+/g, "_")
      .slice(0, 120);

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `inline; filename="${safeFileName.endsWith(".pdf") ? safeFileName : `${safeFileName}.pdf`}"`,
    );
    res.setHeader("Cache-Control", "private, no-store");
    res.send(Buffer.from(arrayBuffer));
  } catch (error) {
    next(error);
  }
}
