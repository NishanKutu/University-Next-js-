import mongoose from "mongoose";

const submissionSchema = new mongoose.Schema(
  {
    assignmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Assignment",
      required: true,
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    studentName: { type: String, required: true },
    studentEmail: { type: String, required: true },
    registrationCode: { type: String, default: "" },
    pdfUrl: { type: String, required: true },
    pdfPublicId: { type: String, default: "" },
    fileName: { type: String, required: true },
    notes: { type: String, default: "" },
    status: {
      type: String,
      enum: ["Submitted", "Graded", "Resubmitted"],
      default: "Submitted",
    },
    marksAwarded: { type: Number, default: null },
    feedback: { type: String, default: "" },
  },
  { timestamps: true },
);

submissionSchema.index({ assignmentId: 1, studentId: 1 }, { unique: true });

const Submission =
  mongoose.models.Submission || mongoose.model("Submission", submissionSchema);

export default Submission;
