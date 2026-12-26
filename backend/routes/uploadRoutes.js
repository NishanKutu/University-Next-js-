import express from "express";
import multer from "multer";
import {
  uploadImage,
  uploadDocument,
  uploadAnnouncementAttachment,
  viewSubmissionPdf,
} from "../controllers/uploadController.js";
import {
  protectRoute,
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = express.Router();

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
]);

const uploadImageMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB max per image
  fileFilter: (_req, file, cb) => {
    if (file.mimetype && ALLOWED_IMAGE_MIME_TYPES.has(file.mimetype)) {
      cb(null, true);
    } else {
      cb(
        new Error(
          "Only JPG, PNG, WEBP, GIF, and AVIF images are allowed (SVG uploads are disabled for security).",
        ),
      );
    }
  },
});

const uploadPdfMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 }, // 15MB max per PDF
  fileFilter: (_req, file, cb) => {
    const isPdfMime = file.mimetype === "application/pdf";
    const isPdfExt = String(file.originalname || "")
      .toLowerCase()
      .endsWith(".pdf");
    if (isPdfMime && isPdfExt) {
      cb(null, true);
    } else {
      cb(new Error("Only PDF (.pdf) documents are allowed."));
    }
  },
});

const ALLOWED_ATTACHMENT_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "text/plain",
]);

const ALLOWED_ATTACHMENT_EXTENSIONS = [
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".gif",
  ".avif",
  ".pdf",
  ".doc",
  ".docx",
  ".xls",
  ".xlsx",
  ".ppt",
  ".pptx",
  ".txt",
];

const uploadAttachmentMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 }, // 15MB max
  fileFilter: (_req, file, cb) => {
    const mimeOk =
      file.mimetype && ALLOWED_ATTACHMENT_MIME_TYPES.has(file.mimetype);
    const extOk = ALLOWED_ATTACHMENT_EXTENSIONS.some((ext) =>
      String(file.originalname || "")
        .toLowerCase()
        .endsWith(ext),
    );
    if (mimeOk || extOk) {
      cb(null, true);
    } else {
      cb(
        new Error(
          "Only images (JPG, PNG, WEBP, GIF, AVIF), PDF, Word, Excel, PowerPoint, and TXT files are allowed.",
        ),
      );
    }
  },
});

// Accepts field name "file" or "image" from ImageUploadDropzone
router.post(
  "/",
  protect,
  authorizeRoles("admin", "Super Admin"),
  (req, res, next) => {
    uploadImageMiddleware.single("file")(req, res, (err) => {
      if (err) return next(err);
      if (req.file) return next();
      uploadImageMiddleware.single("image")(req, res, next);
    });
  },
  uploadImage,
);

// Authenticated PDF upload for student assignment submissions & faculty attachments
router.post(
  "/document",
  protectRoute,
  uploadPdfMiddleware.single("file"),
  uploadDocument,
);

// Authenticated attachment upload for announcements (admin, Super Admin, faculty)
router.post(
  "/announcement",
  protectRoute,
  authorizeRoles("admin", "Super Admin", "faculty"),
  uploadAttachmentMiddleware.single("file"),
  uploadAnnouncementAttachment,
);

// Authenticated inline PDF viewer (uses signed Cloudinary download URL to bypass ACL 401)
router.get("/submissions/:id/file", protectRoute, viewSubmissionPdf);

export default router;
