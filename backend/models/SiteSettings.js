import mongoose from "mongoose";

const siteSettingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: "global",
      unique: true,
    },
    institutionName: {
      type: String,
      default: "Academic Portal",
      trim: true,
    },
    shortName: {
      type: String,
      default: "Portal",
      trim: true,
    },
    tagline: {
      type: String,
      default: "Excellence in Education, Research & Innovation",
      trim: true,
    },
    logoUrl: {
      type: String,
      default: "",
    },
    faviconUrl: {
      type: String,
      default: "",
    },
    theme: {
      accentColor: { type: String, default: "#f59e0b" },
      fontFamily: { type: String, default: "Plus Jakarta Sans" },
      defaultMode: {
        type: String,
        enum: ["system", "light", "dark"],
        default: "system",
      },
    },
    contactSummary: {
      primaryEmail: { type: String, default: "admissions@institution.edu" },
      primaryPhone: { type: String, default: "+977-1-0000000" },
      campusAddress: { type: String, default: "Main Academic Campus" },
    },
    socialLinks: [
      {
        platform: { type: String, trim: true },
        url: { type: String, trim: true },
      },
    ],
    navigationLinks: [
      {
        label: { type: String, trim: true },
        href: { type: String, trim: true },
      },
    ],
    academicSections: {
      type: [String],
      default: ["Section A", "Section B", "Section C", "Section D"],
    },
    footerColumns: {
      type: mongoose.Schema.Types.Mixed,
      default: [],
    },
    seo: {
      metaTitle: {
        type: String,
        default: "Academic Portal — Admissions & Programs",
      },
      metaDescription: {
        type: String,
        default:
          "Explore degree programmes, scholarships, campus events, and admissions.",
      },
      ogImageUrl: { type: String, default: "" },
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

const SiteSettings =
  mongoose.models.SiteSettings ||
  mongoose.model("SiteSettings", siteSettingsSchema);

export default SiteSettings;
