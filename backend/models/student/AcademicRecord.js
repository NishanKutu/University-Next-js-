import mongoose from "mongoose";

const academicRecordSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    faculty: { type: String, required: true, trim: true },
    semester: { type: String, required: true, trim: true },
    courseCode: { type: String, required: true, trim: true },
    courseTitle: { type: String, required: true, trim: true },
    credits: { type: Number, default: 3 },

    // Attendance
    attendedClasses: { type: Number, default: 0 },
    totalClasses: { type: Number, default: 0 },

    // Internal Assessment (College sends total capped at 50%)
    hasPractical: { type: Boolean, default: false },
    internalMarks: { type: Number, default: 0 }, // raw theory internal (0–100)
    practicalMarks: { type: Number, default: 0 }, // raw practical (0–100)
    internalScaled: { type: Number, default: 0 }, // 0–25 (with practical) or 0–50 (theory only)
    practicalScaled: { type: Number, default: 0 }, // 0–25 (with practical) or 0 (theory only)
    totalInternalMarks: { type: Number, default: 0 }, // capped at 50

    // Legacy / Optional Board Exam (external 50%)
    finalMarks: { type: Number, default: 0 }, // kept for backwards compatibility
    boardMarks: { type: mongoose.Schema.Types.Mixed },
    boardGrade: { type: String, default: "Pending" },
    boardGradePoint: { type: Number, default: 0 },

    // Overall calculated grade
    letterGrade: { type: String, default: "In Progress" },
    gradePoint: { type: Number, default: 0 },
  },
  { timestamps: true },
);

academicRecordSchema.index(
  { studentId: 1, semester: 1, courseCode: 1 },
  { unique: true },
);

const AcademicRecord =
  mongoose.models.AcademicRecord ||
  mongoose.model("AcademicRecord", academicRecordSchema);

export default AcademicRecord;
