import mongoose from "mongoose";

const announcementSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    summary: { type: String, required: true },
    category: {
      type: String,
      enum: [
        "Exam Form",
        "Event Registration",
        "Academic Notice",
        "Scholarship",
        "General",
      ],
      default: "Academic Notice",
    },
    targetFaculty: { type: String, default: "All" }, // "All" or specific faculty/department
    targetSemester: { type: String, default: "All" }, // "All" or specific semester/year
    deadlineDate: { type: Date, default: null },
    ctaLabel: { type: String, default: "" },
    ctaLink: { type: String, default: "" },
    pinned: { type: Boolean, default: false },
    postedBy: { type: String, default: "Academic Administration" },
  },
  { timestamps: true },
);

const Announcement =
  mongoose.models.Announcement ||
  mongoose.model("Announcement", announcementSchema);

export default Announcement;
