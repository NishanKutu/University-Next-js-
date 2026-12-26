import mongoose from "mongoose";

// A self-registration request. A User account is created only after an
// admin approves this request.
const pendingSignupSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    password: {
      type: String,
      required: true,
      select: false,
    },
    role: {
      type: String,
      enum: ["faculty", "student"],
      required: true,
    },
    department: {
      type: String,
      trim: true,
      default: "",
    },
    programme: {
      type: String,
      trim: true,
      default: "",
    },
    semester: {
      type: String,
      trim: true,
      default: "Semester 1",
    },
    section: {
      type: String,
      trim: true,
      default: "",
    },
    subRole: {
      type: String,
      trim: true,
      default: "",
    },
    registrationCode: {
      type: String,
      trim: true,
      default: "",
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
      index: true,
    },
    reviewedBy: {
      type: String,
      trim: true,
      default: "",
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true },
);

const PendingSignup =
  mongoose.models.PendingSignup ||
  mongoose.model("PendingSignup", pendingSignupSchema);

export default PendingSignup;
