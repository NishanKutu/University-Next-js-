import Inquiry from "../models/Inquiry.js";
import { escapeRegex } from "../utils/regex.js";

// POST /api/contact -> Public contact form submission
export async function createInquiry(req, res, next) {
  try {
    const body = req.body || {};
    const formData =
      body.formData && typeof body.formData === "object" ? body.formData : body;

    if (!formData || Object.keys(formData).length === 0) {
      return res
        .status(400)
        .json({ success: false, message: "Inquiry fields cannot be empty" });
    }

    const inquiry = await Inquiry.create({
      formData,
      status: "new",
      sourcePage: body.sourcePage || "/contact",
    });

    res.status(201).json({
      success: true,
      message: "Inquiry submitted successfully",
      data: inquiry,
    });
  } catch (error) {
    next(error);
  }
}

// GET /api/contact -> Admin Admissions Inbox list
export async function listInquiries(req, res, next) {
  try {
    const { status } = req.query;
    const normalized = status ? String(status).trim().toLowerCase() : "";
    const filter =
      normalized && normalized !== "all"
        ? {
            status: {
              $regex: new RegExp(`^${escapeRegex(normalized)}$`, "i"),
            },
          }
        : {};

    const inquiries = await Inquiry.find(filter).sort({ createdAt: -1 });

    res.json({
      success: true,
      count: inquiries.length,
      data: inquiries,
    });
  } catch (error) {
    next(error);
  }
}

// PATCH /api/contact/:id -> Update status ("new" | "reviewed" | "replied" | "resolved") or admin notes
export async function updateInquiryStatus(req, res, next) {
  try {
    const { status, notes } = req.body || {};
    const update = {};

    if (status) update.status = String(status).trim().toLowerCase();
    if (typeof notes === "string") update.notes = notes;

    const updated = await Inquiry.findByIdAndUpdate(req.params.id, update, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      return res
        .status(404)
        .json({ success: false, message: "Inquiry not found" });
    }

    res.json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
}

// DELETE /api/contact/:id -> Delete inquiry
export async function deleteInquiry(req, res, next) {
  try {
    const deleted = await Inquiry.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res
        .status(404)
        .json({ success: false, message: "Inquiry not found" });
    }

    res.json({ success: true, message: "Inquiry deleted" });
  } catch (error) {
    next(error);
  }
}
