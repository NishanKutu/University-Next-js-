import User from "../../models/User.js";
import PageContent from "../../models/PageContent.js";
import Assignment from "../../models/student/Assignment.js";
import Submission from "../../models/student/Submission.js";
import Announcement from "../../models/student/Announcement.js";
import AcademicRecord from "../../models/student/AcademicRecord.js";
import {
  calculateInternalSplit,
  calculateGradeFromPercentage,
  normalizeBoardMarks,
} from "../../utils/gradeCalc.js";
import {
  getCoursesCatalog,
  getAcademicSections,
  buildCascadeCatalog,
} from "../../utils/academicCatalog.js";

// GET /api/admin/student-portal/overview
export async function getAdminStudentPortalOverview(req, res, next) {
  try {
    const [
      portalCmsDoc,
      coursesDoc,
      students,
      assignments,
      announcements,
      records,
    ] = await Promise.all([
      PageContent.findOne({ slug: "student-portal" }),
      PageContent.findOne({ slug: "courses" }),
      User.find({ role: "student" }).select("-password").sort({ name: 1 }),
      Assignment.find({}).sort({ dueDate: -1 }),
      Announcement.find({}).sort({ pinned: -1, createdAt: -1 }),
      AcademicRecord.find({})
        .populate(
          "studentId",
          "name email department programme semester section registrationCode",
        )
        .sort({ semester: 1, courseCode: 1 }),
    ]);

    const rawCourses = Array.isArray(coursesDoc?.data?.courses)
      ? coursesDoc.data.courses
      : Array.isArray(coursesDoc?.data?.programmes)
        ? coursesDoc.data.programmes
        : [];

    const { courses: catalogCourses } = await getCoursesCatalog();
    const availableSections = await getAcademicSections();

    res.json({
      success: true,
      portalCms: portalCmsDoc?.data || {},
      students,
      courses: rawCourses,
      catalog: buildCascadeCatalog(catalogCourses),
      availableSections,
      assignments,
      announcements,
      academicRecords: records,
    });
  } catch (error) {
    next(error);
  }
}

// PUT /api/admin/student-portal/cms
export async function updateStudentPortalCms(req, res, next) {
  try {
    const { data } = req.body || {};
    if (!data || typeof data !== "object") {
      return res
        .status(400)
        .json({ success: false, message: "Invalid CMS data payload." });
    }

    const updated = await PageContent.findOneAndUpdate(
      { slug: "student-portal" },
      {
        $set: {
          title: "Student Portal",
          data,
          updatedBy: req.user?.email || "admin",
        },
      },
      { upsert: true, new: true },
    );

    res.json({
      success: true,
      message: "Student Portal CMS configuration saved.",
      data: updated.data,
    });
  } catch (error) {
    next(error);
  }
}

// PUT /api/admin/student-portal/board-exams/:recordId
export async function publishBoardExamResult(req, res, next) {
  try {
    const {
      boardMarks,
      boardGrade,
      boardStatus,
      department,
      programme,
      subjectCode,
      subjectTitle,
      section,
    } = req.body || {};
    const normalizedMarks = normalizeBoardMarks(boardMarks);
    const cleanGrade = String(boardGrade || "Pending").trim();
    const derivedStatus =
      normalizedMarks !== null || cleanGrade !== "Pending"
        ? "Published"
        : "Pending";

    const setFields = {
      boardMarks: normalizedMarks,
      boardGrade: cleanGrade,
      boardStatus: String(boardStatus || derivedStatus).trim(),
    };
    if (department !== undefined) setFields.department = String(department).trim();
    if (programme !== undefined) setFields.programme = String(programme).trim();
    if (subjectCode !== undefined) {
      setFields.subjectCode = String(subjectCode).trim().toUpperCase();
    }
    if (subjectTitle !== undefined) {
      setFields.subjectTitle = String(subjectTitle).trim();
    }
    if (section !== undefined) setFields.section = String(section).trim();

    const updated = await AcademicRecord.findByIdAndUpdate(
      req.params.recordId,
      { $set: setFields },
      { new: true },
    ).populate(
      "studentId",
      "name email department programme semester section registrationCode",
    );

    if (!updated) {
      return res
        .status(404)
        .json({ success: false, message: "Academic record not found." });
    }

    res.json({
      success: true,
      message: "Board exam result updated.",
      data: updated,
    });
  } catch (error) {
    next(error);
  }
}

// PUT /api/admin/student-portal/academics/:recordId
export async function updateAcademicRecord(req, res, next) {
  try {
    const {
      attendedClasses,
      totalClasses,
      internalMarks,
      practicalMarks,
      hasPractical,
      letterGrade,
      credits,
      section,
    } = req.body || {};

    const existing = await AcademicRecord.findById(req.params.recordId);
    if (!existing) {
      return res
        .status(404)
        .json({ success: false, message: "Academic record not found." });
    }

    const nextTotal =
      totalClasses !== undefined
        ? Math.max(0, Number(totalClasses) || 0)
        : existing.totalClasses;
    const nextAttended =
      attendedClasses !== undefined
        ? Math.max(0, Math.min(nextTotal, Number(attendedClasses) || 0))
        : Math.min(nextTotal, existing.attendedClasses);
    const nextHasPractical =
      hasPractical !== undefined
        ? Boolean(hasPractical)
        : Boolean(existing.hasPractical);
    const nextRawInternal =
      internalMarks !== undefined ? internalMarks : existing.internalMarks;
    const nextRawPractical =
      practicalMarks !== undefined ? practicalMarks : existing.practicalMarks;

    const split = calculateInternalSplit({
      hasPractical: nextHasPractical,
      internalMarks: nextRawInternal,
      practicalMarks: nextRawPractical,
    });
    const internalPct = (split.totalInternalMarks / 50) * 100;
    const computedGrade = calculateGradeFromPercentage(internalPct);

    existing.attendedClasses = nextAttended;
    existing.totalClasses = nextTotal;
    existing.hasPractical = nextHasPractical;
    existing.internalMarks = split.internalMarks;
    existing.practicalMarks = split.practicalMarks;
    existing.internalScaled = split.internalScaled;
    existing.practicalScaled = split.practicalScaled;
    existing.totalInternalMarks = split.totalInternalMarks;
    existing.gradePoint = computedGrade.gradePoint;
    existing.letterGrade =
      letterGrade !== undefined && String(letterGrade).trim()
        ? String(letterGrade).trim()
        : computedGrade.letterGrade;

    if (credits !== undefined) existing.credits = Number(credits) || 3;
    if (section !== undefined) existing.section = String(section).trim();

    await existing.save();

    const populated = await AcademicRecord.findById(existing._id).populate(
      "studentId",
      "name email department programme semester section registrationCode",
    );

    res.json({
      success: true,
      message: "Attendance & internal grade updated.",
      data: populated,
    });
  } catch (error) {
    next(error);
  }
}

// POST /api/admin/student-portal/assignments
export async function createAdminAssignment(req, res, next) {
  try {
    const {
      title,
      description,
      courseCode,
      courseTitle,
      department,
      programme,
      subjectCode,
      section,
      faculty,
      semester,
      dueDate,
      maxMarks,
      attachmentUrl,
      createdByName,
    } = req.body || {};

    if (!title || !courseCode || !courseTitle || !faculty || !semester || !dueDate) {
      return res.status(400).json({
        success: false,
        message:
          "Title, course code, course title, faculty, semester, and due date are required.",
      });
    }

    const assignment = await Assignment.create({
      title: String(title).trim(),
      description: String(description || "").trim(),
      courseCode: String(courseCode).trim().toUpperCase(),
      courseTitle: String(courseTitle).trim(),
      department: String(department || faculty || "").trim(),
      programme: String(programme || "").trim(),
      subjectCode: String(subjectCode || "").trim().toUpperCase(),
      section: String(section || "").trim(),
      faculty: String(faculty).trim(),
      semester: String(semester).trim(),
      dueDate: new Date(dueDate),
      maxMarks: Math.max(1, Number(maxMarks) || 100),
      attachmentUrl: String(attachmentUrl || "").trim(),
      createdByEmail: req.user?.email || "admin@institution.edu",
      createdByName: String(createdByName || req.user?.name || "Administration").trim(),
    });
    res.status(201).json({
      success: true,
      message: "Assignment created.",
      data: assignment,
    });
  } catch (error) {
    next(error);
  }
}

// DELETE /api/admin/student-portal/assignments/:id
export async function deleteAdminAssignment(req, res, next) {
  try {
    await Assignment.findByIdAndDelete(req.params.id);
    await Submission.deleteMany({ assignmentId: req.params.id });
    res.json({ success: true, message: "Assignment deleted." });
  } catch (error) {
    next(error);
  }
}

// POST /api/admin/student-portal/announcements
export async function createAdminAnnouncement(req, res, next) {
  try {
    const {
      title,
      summary,
      category,
      targetFaculty,
      targetProgramme,
      targetSemester,
      targetSection,
      deadlineDate,
      ctaLabel,
      ctaLink,
      pinned,
      postedBy,
    } = req.body || {};

    if (!title || !summary) {
      return res.status(400).json({
        success: false,
        message: "Announcement title and summary are required.",
      });
    }

    const announcement = await Announcement.create({
      title: String(title).trim(),
      summary: String(summary).trim(),
      category: category || "Academic Notice",
      targetFaculty: String(targetFaculty || "All").trim(),
      targetProgramme: String(targetProgramme || "All").trim(),
      targetSemester: String(targetSemester || "All").trim(),
      targetSection: String(targetSection || "All").trim(),
      deadlineDate: deadlineDate ? new Date(deadlineDate) : null,
      ctaLabel: String(ctaLabel || "").trim(),
      ctaLink: String(ctaLink || "").trim(),
      pinned: Boolean(pinned),
      postedBy: String(postedBy || req.user?.name || "Administration").trim(),
    });
    res.status(201).json({
      success: true,
      message: "Announcement published.",
      data: announcement,
    });
  } catch (error) {
    next(error);
  }
}

// DELETE /api/admin/student-portal/announcements/:id
export async function deleteAdminAnnouncement(req, res, next) {
  try {
    await Announcement.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "Announcement deleted." });
  } catch (error) {
    next(error);
  }
}
