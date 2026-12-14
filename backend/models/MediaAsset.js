import mongoose from "mongoose";

const mediaAssetSchema = new mongoose.Schema(
  {
    url: {
      type: String,
      required: true,
    },
    publicId: {
      type: String,
      required: true,
      unique: true,
    },
    folder: {
      type: String,
      default: "university_cms/uploads",
    },
    originalName: {
      type: String,
      default: "",
    },
    format: {
      type: String,
      default: "",
    },
    bytes: {
      type: Number,
      default: 0,
    },
    width: {
      type: Number,
      default: 0,
    },
    height: {
      type: Number,
      default: 0,
    },
    uploadedBy: {
      type: String,
      default: "admin",
    },
  },
  { timestamps: true },
);

const MediaAsset =
  mongoose.models.MediaAsset || mongoose.model("MediaAsset", mediaAssetSchema);

export default MediaAsset;
