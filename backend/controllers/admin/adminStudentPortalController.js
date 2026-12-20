import User from "../../models/User.js";
import PageContent from "../../models/PageContent.js";
import Assignment from "../../models/student/Assignment.js";
import Submission from "../../models/student/Submission.js";
import Announcement from "../../models/student/Announcement.js";
import AcademicRecord from "../../models/student/AcademicRecord.js";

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
          "name email department programme semester registrationCode",
        )
        .sort({ semester: 1, courseCode: 1 }),
    ]);

    const rawCourses = Array.isArray(coursesDoc?.data?.courses)
      ? coursesDoc.data.courses
      : Array.isArray(coursesDoc?.data?.programmes)
        ? coursesDoc.data.programmes
        : [];

    res.json({
      success: true,
      portalCms: portalCmsDoc?.data || {},
      students,
      courses: rawCourses,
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
    const { boardMarks, boardGrade, boardStatus } = req.body || {};

    const updated = await AcademicRecord.findByIdAndUpdate(
      req.params.recordId,
      {
        $set: {
          boardMarks:
            boardMarks === "" || boardMarks === undefined
              ? null
              : Number(boardMarks),
          boardGrade: String(boardGrade || "Pending").trim(),
          boardStatus: String(boardStatus || "Published").trim(),
        },
      },
      { new: true },
    ).populate(
      "studentId",
      "name email department programme semester registrationCode",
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
    } = req.body || {};

    const updated = await AcademicRecord.findByIdAndUpdate(
      req.params.recordId,
      {
        $set: {
          ...(attendedClasses !== undefined
            ? { attendedClasses: Number(attendedClasses) }
            : {}),
          ...(totalClasses !== undefined
            ? { totalClasses: Number(totalClasses) }
            : {}),
          ...(internalMarks !== undefined
            ? { internalMarks: Number(internalMarks) }
            : {}),
          ...(practicalMarks !== undefined
            ? { practicalMarks: Number(practicalMarks) }
            : {}),
          ...(hasPractical !== undefined
            ? { hasPractical: Boolean(hasPractical) }
            : {}),
          ...(letterGrade !== undefined
            ? { letterGrade: String(letterGrade).trim() }
            : {}),
          ...(credits !== undefined ? { credits: Number(credits) } : {}),
        },
      },
      { new: true },
    ).populate(
      "studentId",
      "name email department programme semester registrationCode",
    );

    if (!updated) {
      return res
        .status(404)
        .json({ success: false, message: "Academic record not found." });
    }

    res.json({
      success: true,
      message: "Attendance & internal grade updated.",
      data: updated,
    });
  } catch (error) {
    next(error);
  }
}

// POST /api/admin/student-portal/assignments
export async function createAdminAssignment(req, res, next) {
  try {
    const assignment = await Assignment.create({
      ...req.body,
      createdByName:
        req.body?.createdByName || req.user?.name || "Administration",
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
    const announcement = await Announcement.create({
      ...req.body,
      postedBy: req.body?.postedBy || req.user?.name || "Administration",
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
