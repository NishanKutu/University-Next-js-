import mongoose from "mongoose";

const inquirySchema = new mongoose.Schema(
  {
    formData: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
      default: {},
    },
    status: {
      type: String,
      enum: [
        "new",
        "reviewed",
        "resolved",
        "replied",
        "New",
        "Reviewed",
        "Resolved",
        "Replied",
      ],
      default: "New",
    },
    sourcePage: {
      type: String,
      default: "/contact",
    },
    notes: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
    minimize: false,
  },
);

const Inquiry =
  mongoose.models.Inquiry || mongoose.model("Inquiry", inquirySchema);

export default Inquiry;
