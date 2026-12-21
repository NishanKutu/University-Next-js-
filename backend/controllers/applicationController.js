import Application from "../models/Application.js";
import AuditLog from "../models/AuditLog.js";
import { escapeRegex } from "../utils/regex.js";

// POST /api/applications -> Public admission & scholarship submission
export async function submitApplication(req, res, next) {
  try {
    const {
      applicantName,
      email,
      phone,
      studyLevel,
      programTitle,
      scholarshipRequested,
      qualifyingScorePercent,
      documents,
      additionalData,
    } = req.body || {};

    if (!applicantName || !email || !phone || !programTitle) {
      return res.status(400).json({
        success: false,
        message:
          "Applicant name, email, phone, and target programme are required.",
      });
    }

    const created = await Application.create({
      applicantName,
      email,
      phone,
      studyLevel,
      programTitle,
      scholarshipRequested,
      qualifyingScorePercent,
      documents: Array.isArray(documents) ? documents : [],
      additionalData: additionalData || {},
    });

    res.status(201).json({
      success: true,
      message: "Application submitted successfully",
      referenceNumber: created.referenceNumber,
      data: created,
    });
  } catch (error) {
    next(error);
  }
}

// GET /api/applications/track/:ref -> Public status lookup by reference number & email
export async function trackApplication(req, res, next) {
  try {
    const ref = String(req.params.ref || "")
      .toUpperCase()
      .trim();
    const email = String(req.query.email || "")
      .toLowerCase()
      .trim();

    if (!ref || !email) {
      return res.status(400).json({
        success: false,
        message: "Both reference number and applicant email are required.",
      });
    }

    const appDoc = await Application.findOne({
      referenceNumber: ref,
      email,
    }).select(
      "referenceNumber applicantName programTitle studyLevel scholarshipRequested status createdAt updatedAt",
    );

    if (!appDoc) {
      return res.status(404).json({
        success: false,
        message:
          "No matching application found for that reference number and email.",
      });
    }

    res.json({ success: true, data: appDoc });
  } catch (error) {
    next(error);
  }
}

// GET /api/applications -> Admin Admissions Pipeline list
export async function listApplications(req, res, next) {
  try {
    const { status, search } = req.query;
    const filter = {};

    if (status && status !== "all") {
      filter.status = status;
    }

    if (search && search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), "i");
      filter.$or = [
        { applicantName: regex },
        { email: regex },
        { referenceNumber: regex },
        { programTitle: regex },
      ];
    }

    const applications = await Application.find(filter).sort({ createdAt: -1 });

    res.json({
      success: true,
      count: applications.length,
      data: applications,
    });
  } catch (error) {
    next(error);
  }
}

// PATCH /api/applications/:id -> Update admission decision or reviewer notes
export async function updateApplication(req, res, next) {
  try {
    const { status, reviewerNotes } = req.body || {};
    const update = {};

    if (status) update.status = status;
    if (typeof reviewerNotes === "string") update.reviewerNotes = reviewerNotes;

    const updated = await Application.findByIdAndUpdate(req.params.id, update, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      return res
        .status(404)
        .json({ success: false, message: "Application not found" });
    }

    await AuditLog.create({
      actorEmail: req.user?.email || "admin",
      action: "UPDATE_APPLICATION",
      resourceType: "Application",
      resourceId: updated.referenceNumber,
      summary: `Updated ${updated.applicantName} (${updated.referenceNumber}) status to ${updated.status}`,
    });

    res.json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
}

// DELETE /api/applications/:id -> Delete application record
export async function deleteApplication(req, res, next) {
  try {
    const deleted = await Application.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res
        .status(404)
        .json({ success: false, message: "Application not found" });
    }
    res.json({ success: true, message: "Application deleted" });
  } catch (error) {
    next(error);
  }
}
