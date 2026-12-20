import mongoose from "mongoose";

const assignmentSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    courseCode: { type: String, required: true, trim: true },
    courseTitle: { type: String, required: true, trim: true },
    faculty: { type: String, required: true, trim: true }, // e.g. "School of Computing"
    semester: { type: String, required: true, trim: true }, // e.g. "Semester 1" or "Year 1"
    dueDate: { type: Date, required: true },
    maxMarks: { type: Number, default: 100 },
    attachmentUrl: { type: String, default: "" },
    createdByEmail: { type: String, default: "faculty@institution.edu" },
    createdByName: { type: String, default: "Course Instructor" },
  },
  { timestamps: true },
);

const Assignment =
  mongoose.models.Assignment || mongoose.model("Assignment", assignmentSchema);

export default Assignment;
