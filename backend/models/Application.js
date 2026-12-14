import mongoose from "mongoose";

const applicationSchema = new mongoose.Schema(
  {
    referenceNumber: {
      type: String,
      unique: true,
      index: true,
    },
    applicantName: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    studyLevel: {
      type: String,
      enum: ["Undergraduate", "Postgraduate", "Diploma / Certificate", "Other"],
      default: "Undergraduate",
    },
    programTitle: {
      type: String,
      required: true,
      trim: true,
    },
    scholarshipRequested: {
      type: String,
      default: "",
      trim: true,
    },
    qualifyingScorePercent: {
      type: Number,
      min: 0,
      max: 100,
      default: null,
    },
    documents: [
      {
        label: { type: String, trim: true },
        url: { type: String, trim: true },
      },
    ],
    additionalData: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    status: {
      type: String,
      enum: [
        "submitted",
        "under_review",
        "interview_scheduled",
        "accepted",
        "rejected",
      ],
      default: "submitted",
    },
    reviewerNotes: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
    minimize: false,
  },
);

applicationSchema.pre("save", async function () {
  if (!this.referenceNumber) {
    const year = new Date().getFullYear();
    const randomSuffix = Math.floor(10000 + Math.random() * 90000);
    this.referenceNumber = `APP-${year}-${randomSuffix}`;
  }
});

const Application =
  mongoose.models.Application ||
  mongoose.model("Application", applicationSchema);

export default Application;
