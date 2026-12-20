import User from "../../models/User.js";
import AcademicRecord from "../../models/student/AcademicRecord.js";

// GET /api/admin/board-exams?studentId=...&semester=...
export async function getAdminBoardExams(req, res, next) {
  try {
    const filter = {};
    if (req.query.studentId) filter.studentId = req.query.studentId;
    if (req.query.semester) filter.semester = String(req.query.semester).trim();

    const records = await AcademicRecord.find(filter)
      .populate("studentId", "name email registrationCode department semester")
      .sort({ semester: 1, courseCode: 1 });

    res.json({ success: true, data: records });
  } catch (error) {
    next(error);
  }
}

// PATCH /api/admin/board-exams -> Admin publishes official board exam result as-is (no calculation)
export async function upsertBoardExamResult(req, res, next) {
  try {
    const {
      studentId,
      semester,
      courseCode,
      courseTitle,
      credits,
      boardMarks,
      boardGrade,
    } = req.body || {};

    if (!studentId || !semester || !courseCode) {
      return res.status(400).json({
        success: false,
        message: "Student, semester, and course code are required.",
      });
    }

    const student = await User.findById(studentId);
    if (!student || student.role !== "student") {
      return res
        .status(404)
        .json({ success: false, message: "Student record not found." });
    }

    const update = {
      boardMarks:
        boardMarks === "" || boardMarks === null || boardMarks === undefined
          ? null
          : String(boardMarks).trim(),
      boardGrade: String(boardGrade || "Pending").trim(),
    };

    const setOnInsert = {
      studentId: student._id,
      faculty: student.department || "General",
      semester: String(semester).trim(),
      courseCode: String(courseCode).trim().toUpperCase(),
      courseTitle: String(courseTitle || courseCode).trim(),
      credits: Number(credits) || 3,
    };

    const record = await AcademicRecord.findOneAndUpdate(
      {
        studentId: student._id,
        semester: String(semester).trim(),
        courseCode: String(courseCode).trim().toUpperCase(),
      },
      { $set: update, $setOnInsert: setOnInsert },
      { new: true, upsert: true },
    );

    res.json({
      success: true,
      message: "Board exam result published.",
      data: record,
    });
  } catch (error) {
    next(error);
  }
}
