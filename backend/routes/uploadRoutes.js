import express from "express";
import multer from "multer";
import {
  uploadImage,
  uploadDocument,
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

// Authenticated inline PDF viewer (uses signed Cloudinary download URL to bypass ACL 401)
router.get("/submissions/:id/file", protectRoute, viewSubmissionPdf);

export default router;
