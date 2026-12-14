import mongoose from "mongoose";

const auditLogSchema = new mongoose.Schema(
  {
    actorEmail: {
      type: String,
      default: "admin",
    },
    action: {
      type: String,
      required: true,
    },
    resourceType: {
      type: String,
      required: true,
    },
    resourceId: {
      type: String,
      default: "",
    },
    summary: {
      type: String,
      default: "",
    },
  },
  { timestamps: true },
);

const AuditLog =
  mongoose.models.AuditLog || mongoose.model("AuditLog", auditLogSchema);

export default AuditLog;
