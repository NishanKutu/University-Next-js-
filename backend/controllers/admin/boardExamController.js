import User from "../../models/User.js";
import AcademicRecord from "../../models/student/AcademicRecord.js";
import { normalizeBoardMarks } from "../../utils/gradeCalc.js";
import {
  getCoursesCatalog,
  getAcademicRoster,
  findProgramme,
  resolveSubject as resolveCatalogSubject,
} from "../../utils/academicCatalog.js";

function deriveBoardStatus(normalizedMarks, cleanGrade) {
  return normalizedMarks !== null || cleanGrade !== "Pending"
    ? "Published"
    : "Pending";
}

// GET /api/admin/board-exams?studentId=...&semester=...&department=...&programme=...&section=...&subjectCode=...
export async function getAdminBoardExams(req, res, next) {
  try {
    const filter = {};
    if (req.query.studentId) filter.studentId = req.query.studentId;
    if (req.query.semester) filter.semester = String(req.query.semester).trim();
    if (req.query.subjectCode) {
      filter.courseCode = String(req.query.subjectCode).trim().toUpperCase();
    }

    const hasCascadeFilters = ["department", "programme", "section"].some(
      (key) => String(req.query[key] || "").trim(),
    );

    if (hasCascadeFilters) {
      const roster = await getAcademicRoster({
        department: String(req.query.department || "").trim(),
        programme: String(req.query.programme || "").trim(),
        semester: String(req.query.semester || "").trim(),
        section: String(req.query.section || "").trim(),
        subjectCode: String(req.query.subjectCode || "").trim().toUpperCase(),
      });
      const ids = roster.students.map((s) => s._id);
      filter.studentId = filter.studentId
        ? { $in: ids.filter((id) => String(id) === String(filter.studentId)) }
        : { $in: ids };
    }

    const records = await AcademicRecord.find(filter)
      .populate(
        "studentId",
        "name email registrationCode department programme semester section",
      )
      .sort({ semester: 1, courseCode: 1 });

    res.json({ success: true, data: records });
  } catch (error) {
    next(error);
  }
}

// GET /api/admin/board-exams/roster?department=&programme=&semester=&section=&subjectCode=
// Returns matching students (including students with no academic record yet)
// plus the CMS cascade catalogue and any existing records for the selection.
export async function getBoardExamRoster(req, res, next) {
  try {
    const roster = await getAcademicRoster({
      department: String(req.query.department || "").trim(),
      programme: String(req.query.programme || "").trim(),
      semester: String(req.query.semester || "").trim(),
      section: String(req.query.section || "").trim(),
      subjectCode: String(req.query.subjectCode || "").trim().toUpperCase(),
    });

    res.json({
      success: true,
      filters: {
        department: roster.department,
        programme: roster.programme,
        semester: roster.semester,
        section: roster.section,
        subjectCode: roster.subjectCode,
      },
      catalogue: roster.catalog,
      programme: roster.matchedCourse
        ? {
            id: roster.matchedCourse.id,
            code: roster.matchedCourse.code,
            title: roster.matchedCourse.title,
            department: roster.matchedCourse.department,
          }
        : null,
      subjects: roster.subjectList,
      sections: roster.sections,
      students: roster.students,
      academicRecords: roster.academicRecords,
    });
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
      section,
      department,
      programme,
      courseCode,
      courseTitle,
      subjectCode,
      subjectTitle,
      credits,
      boardMarks,
      boardGrade,
    } = req.body || {};

    const resolvedCode = String(subjectCode || courseCode || "")
      .trim()
      .toUpperCase();

    if (!studentId || !semester || !resolvedCode) {
      return res.status(400).json({
        success: false,
        message: "Student, semester, and subject code are required.",
      });
    }

    const student = await User.findById(studentId);
    if (!student || student.role !== "student") {
      return res
        .status(404)
        .json({ success: false, message: "Student record not found." });
    }

    const normalizedMarks = normalizeBoardMarks(boardMarks);
    const cleanGrade = String(boardGrade || "Pending").trim();
    const update = {
      boardMarks: normalizedMarks,
      boardGrade: cleanGrade,
      boardStatus: deriveBoardStatus(normalizedMarks, cleanGrade),
      department: String(department || student.department || "").trim(),
      programme: String(programme || student.programme || "").trim(),
      subjectCode: resolvedCode,
      subjectTitle: String(subjectTitle || courseTitle || resolvedCode).trim(),
      section: String(section ?? student.section ?? "").trim(),
    };

    const setOnInsert = {
      studentId: student._id,
      faculty: student.department || "General",
      semester: String(semester).trim(),
      courseCode: resolvedCode,
      courseTitle: String(courseTitle || subjectTitle || resolvedCode).trim(),
      credits: Number(credits) || 3,
    };

    const record = await AcademicRecord.findOneAndUpdate(
      {
        studentId: student._id,
        semester: String(semester).trim(),
        courseCode: resolvedCode,
      },
      { $set: update, $setOnInsert: setOnInsert },
      { new: true, upsert: true, setDefaultsOnInsert: true },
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

// POST /api/admin/board-exams/bulk -> Publish board results for a filtered roster.
// Works for students with no existing academic record (creates the record).
// Subjects are accepted ONLY from the CMS course syllabus.
export async function bulkUpsertBoardExamResults(req, res, next) {
  try {
    const {
      department,
      programme,
      semester,
      section,
      subjectCode,
      subjectTitle,
      credits,
      records,
    } = req.body || {};

    if (!programme || !semester) {
      return res.status(400).json({
        success: false,
        message: "Programme and semester are required.",
      });
    }

    if (!Array.isArray(records) || records.length === 0) {
      return res.status(400).json({
        success: false,
        message: "At least one student result is required.",
      });
    }

    const { courses } = await getCoursesCatalog();
    const course = findProgramme(courses, { department, programme });

    if (!course) {
      return res.status(400).json({
        success: false,
        message: "Select a programme from the CMS course catalog.",
      });
    }

    const subject = resolveCatalogSubject(course, {
      semester,
      subjectCode,
      subjectTitle,
    });

    if (!subject) {
      return res.status(400).json({
        success: false,
        message:
          "Subject must be selected from the CMS syllabus for this programme and semester.",
      });
    }

    const cleanSemester = String(semester).trim();
    const resolvedDepartment = String(
      course.department || department || "",
    ).trim();
    const savedRecords = [];
    const skipped = [];

    for (const entry of records) {
      const studentId = entry?.studentId;
      const student = studentId ? await User.findById(studentId) : null;

      if (!student || student.role !== "student") {
        skipped.push({
          studentId: String(studentId || ""),
          reason: "Student not found.",
        });
        continue;
      }

      const normalizedMarks = normalizeBoardMarks(entry.boardMarks);
      const cleanGrade = String(entry.boardGrade || "Pending").trim();
      const boardStatus = String(
        entry.boardStatus || deriveBoardStatus(normalizedMarks, cleanGrade),
      ).trim();

      const resolvedSection = String(
        entry.section || section || student.section || "",
      ).trim();

      const record = await AcademicRecord.findOneAndUpdate(
        {
          studentId: student._id,
          semester: cleanSemester,
          courseCode: subject.code,
        },
        {
          $set: {
            boardMarks: normalizedMarks,
            boardGrade: cleanGrade,
            boardStatus,
            department: resolvedDepartment,
            programme: course.title,
            subjectCode: subject.code,
            subjectTitle: subject.title,
            section: resolvedSection,
          },
          $setOnInsert: {
            studentId: student._id,
            faculty: resolvedDepartment || student.department || "General",
            semester: cleanSemester,
            courseCode: subject.code,
            courseTitle: subject.title,
            credits: Number(credits ?? subject.credits) || 3,
          },
        },
        { new: true, upsert: true, setDefaultsOnInsert: true },
      );

      savedRecords.push(record);
    }

    res.json({
      success: true,
      message: `Board results published for ${savedRecords.length} student(s).`,
      programme: { code: course.code, title: course.title },
      subject,
      data: savedRecords,
      skipped,
    });
  } catch (error) {
    next(error);
  }
}
