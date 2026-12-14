import express from "express";
import multer from "multer";
import { uploadImage } from "../controllers/uploadController.js";
import { protectAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB max per image
  fileFilter: (_req, file, cb) => {
    if (file.mimetype && file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files (JPG, PNG, WEBP, SVG) are allowed"));
    }
  },
});

// Accepts field name "file" or "image" from ImageUploadDropzone
router.post(
  "/",
  protectAdmin,
  (req, res, next) => {
    upload.single("file")(req, res, (err) => {
      if (err) return next(err);
      if (req.file) return next();
      upload.single("image")(req, res, next);
    });
  },
  uploadImage,
);

export default router;
