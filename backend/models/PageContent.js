import mongoose from "mongoose";

const pageContentSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    title: {
      type: String,
      default: "",
      trim: true,
    },
    seo: {
      metaTitle: { type: String, default: "", trim: true },
      metaDescription: { type: String, default: "", trim: true },
      keywords: [{ type: String, trim: true }],
      canonicalUrl: { type: String, default: "", trim: true },
      ogImageUrl: { type: String, default: "", trim: true },
      noIndex: { type: Boolean, default: false },
    },
    data: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    updatedBy: {
      type: String,
      default: "admin",
    },
  },
  {
    timestamps: true,
    minimize: false,
  },
);

const PageContent =
  mongoose.models.PageContent ||
  mongoose.model("PageContent", pageContentSchema);

export default PageContent;
