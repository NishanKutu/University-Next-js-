"use client";

import * as React from "react";
import { useStudentPortal } from "@/lib/useStudentPortal";
import { Button } from "@/components/ui/button";
import {
  FileText,
  Upload,
  CheckCircle2,
  Clock,
  AlertCircle,
  Loader2,
  ExternalLink,
  Award,
  RotateCcw,
  Lock,
} from "lucide-react";

export default function StudentAssignmentsPage() {
  const { data, loading, error, submitAssignment, unsubmitAssignment } =
    useStudentPortal();

  const [selectedFiles, setSelectedFiles] = React.useState({});
  const [notesMap, setNotesMap] = React.useState({});
  const [uploadingId, setUploadingId] = React.useState("");
  const [unsubmittingId, setUnsubmittingId] = React.useState("");
  const [banner, setBanner] = React.useState({ type: "", text: "" });

  const profile = data?.profile || {};
  const cms = data?.portalCms?.assignments || {};
  const assignments = data?.assignments || [];
  const deptLabel = profile.department || profile.faculty || "Department";

  const showBanner = (type, text) => {
    setBanner({ type, text });
    setTimeout(() => setBanner({ type: "", text: "" }), 5000);
  };

  const handleFilePick = (assignmentId, file) => {
    if (!file) return;
    if (
      file.type !== "application/pdf" &&
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      showBanner(
        "error",
        "Only PDF files (.pdf) are accepted for assignment submission.",
      );
      return;
    }
    setSelectedFiles((prev) => ({ ...prev, [assignmentId]: file }));
  };

  const handleSubmitPdf = async (assignmentId) => {
    const file = selectedFiles[assignmentId];
    if (!file) {
      showBanner("error", "Please choose a PDF file before submitting.");
      return;
    }

    setUploadingId(assignmentId);
    try {
      const res = await submitAssignment({
        assignmentId,
        file,
        notes: notesMap[assignmentId] || "",
      });

      setSelectedFiles((prev) => {
        const next = { ...prev };
        delete next[assignmentId];
        return next;
      });
      showBanner(
        "success",
        res?.message || `Submitted "${file.name}" successfully!`,
      );
    } catch (err) {
      showBanner("error", err.message || "Submission failed.");
    } finally {
      setUploadingId("");
    }
  };

  const handleUnsubmitPdf = async (assignmentId) => {
    if (
      typeof window !== "undefined" &&
      !window.confirm(
        "Withdraw your submitted PDF? You can upload a revised PDF afterward before grading.",
      )
    ) {
      return;
    }

    setUnsubmittingId(assignmentId);
    try {
      const res = await unsubmitAssignment(assignmentId);
      showBanner(
        "success",
        res?.message || "Assignment submission withdrawn (unsubmitted).",
      );
    } catch (err) {
      showBanner("error", err.message || "Could not unsubmit assignment.");
    } finally {
      setUnsubmittingId("");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 py-20 text-xs text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin text-emerald-500" />
        <span>Loading assignments for your department & semester...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-3xl border border-destructive/40 bg-destructive/10 p-6 text-xs text-destructive">
        {error}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="rounded-3xl border border-border/80 bg-card/90 p-6 shadow-xs">
        <div className="mb-1.5 inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-3 py-0.5 text-[11px] font-bold tracking-wider text-emerald-600 uppercase dark:text-emerald-400">
          <FileText className="h-3 w-3" />
          <span>
            {deptLabel} • {profile.semester}
          </span>
        </div>
        <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
          {cms.title || "Course Assignments & PDF Submission"}
        </h1>
        <p className="mt-1 text-xs text-muted-foreground">
          Assignments below are filtered specifically for{" "}
          <strong className="text-foreground">{deptLabel}</strong> (
          <strong className="text-foreground">{profile.semester}</strong>).
          Submit, replace, or unsubmit your PDF before faculty grading.
        </p>
      </div>

      {banner.text && (
        <div
          className={`flex items-center gap-2 rounded-2xl border px-4 py-3 text-xs font-semibold ${
            banner.type === "error"
              ? "border-destructive/40 bg-destructive/10 text-destructive"
              : "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
          }`}
        >
          {banner.type === "error" ? (
            <AlertCircle className="h-4 w-4 shrink-0" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
          )}
          <span>{banner.text}</span>
        </div>
      )}

      {assignments.length === 0 ? (
        <div className="rounded-3xl border border-border/80 bg-card/90 p-12 text-center text-xs text-muted-foreground">
          {cms.emptyMessagePrefix || "No active assignments posted for"}{" "}
          {deptLabel} ({profile.semester}) yet.
        </div>
      ) : (
        <div className="space-y-4">
          {assignments.map((item) => {
            const sub = item.submission;
            const isGraded = sub?.status === "Graded";
            const due = new Date(item.dueDate);
            const isOverdue = !sub && due < new Date();
            const pickedFile = selectedFiles[item._id];
            const isUploading = uploadingId === item._id;
            const isUnsubmitting = unsubmittingId === item._id;

            return (
              <div
                key={item._id}
                className="rounded-3xl border border-border/80 bg-card/90 p-6 shadow-xs"
              >
                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 font-mono text-[11px] font-bold text-amber-700 dark:text-amber-300">
                        {item.courseCode}
                      </span>
                      <span className="text-xs font-semibold text-muted-foreground">
                        {item.courseTitle}
                      </span>
                      <span className="rounded-full border border-border/80 px-2.5 py-0.5 text-[11px] text-muted-foreground">
                        Max Marks: {item.maxMarks}
                      </span>
                    </div>

                    <h2 className="text-lg font-extrabold text-foreground">
                      {item.title}
                    </h2>
                    <p className="max-w-3xl text-xs leading-relaxed text-muted-foreground">
                      {item.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-4 pt-1 text-[11px]">
                      <span
                        className={`inline-flex items-center gap-1 font-semibold ${
                          isOverdue
                            ? "text-destructive"
                            : "text-muted-foreground"
                        }`}
                      >
                        <Clock className="h-3.5 w-3.5" />
                        <span>
                          Due:{" "}
                          {due.toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </span>
                      </span>

                      <span>Instructor: {item.createdByName}</span>

                      {item.attachmentUrl && (
                        <a
                          href={item.attachmentUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-bold text-emerald-600 hover:underline dark:text-emerald-400"
                        >
                          <span>Download Brief PDF</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="shrink-0">
                    {sub ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>{sub.status}</span>
                      </span>
                    ) : (
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                          isOverdue
                            ? "bg-destructive/15 text-destructive"
                            : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                        }`}
                      >
                        <Clock className="h-3.5 w-3.5" />
                        <span>{isOverdue ? "Overdue" : "Pending PDF"}</span>
                      </span>
                    )}
                  </div>
                </div>

                {sub && (
                  <div className="mt-4 flex flex-col justify-between gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 sm:flex-row sm:items-center">
                    <div className="space-y-1 text-xs">
                      <p className="font-bold text-foreground">
                        Uploaded File: {sub.fileName}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        Submitted on{" "}
                        {new Date(sub.updatedAt).toLocaleString("en-US", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                        {sub.notes ? ` • Note: "${sub.notes}"` : ""}
                      </p>
                      {sub.marksAwarded !== null &&
                        sub.marksAwarded !== undefined && (
                          <p className="inline-flex items-center gap-1 pt-1 font-bold text-emerald-700 dark:text-emerald-300">
                            <Award className="h-3.5 w-3.5" />
                            <span>
                              Score: {sub.marksAwarded} / {item.maxMarks}
                              {sub.feedback ? ` — "${sub.feedback}"` : ""}
                            </span>
                          </p>
                        )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
                      <a
                        href={`/api/upload/submissions/${sub._id}/file`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-background px-3.5 py-1.5 text-xs font-bold text-foreground hover:bg-accent"
                      >
                        <span>View Submitted PDF</span>
                        <ExternalLink className="h-3.5 w-3.5 text-emerald-500" />
                      </a>

                      {!isGraded && (
                        <button
                          type="button"
                          disabled={isUnsubmitting}
                          onClick={() => handleUnsubmitPdf(item._id)}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-destructive/40 bg-destructive/10 px-3.5 py-1.5 text-xs font-bold text-destructive transition hover:bg-destructive/20 disabled:opacity-50"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          <span>
                            {isUnsubmitting
                              ? "Unsubmitting..."
                              : cms.unsubmitLabel || "Unsubmit"}
                          </span>
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {isGraded ? (
                  <div className="mt-4 flex items-center gap-2 border-t border-border/60 pt-4 text-xs font-medium text-muted-foreground">
                    <Lock className="h-3.5 w-3.5 text-amber-500" />
                    <span>
                      {cms.lockedNotice ||
                        "This submission has been graded by faculty and is locked from further edits or unsubmission."}
                    </span>
                  </div>
                ) : (
                  <div className="mt-4 grid grid-cols-1 gap-3 border-t border-border/60 pt-4 sm:grid-cols-12 sm:items-center">
                    <div className="sm:col-span-5">
                      <label className="flex cursor-pointer items-center justify-between gap-2 rounded-xl border border-dashed border-border bg-background/80 px-3.5 py-2 text-xs hover:border-emerald-500">
                        <span className="truncate font-medium text-foreground">
                          {pickedFile
                            ? pickedFile.name
                            : sub
                              ? "Choose replacement PDF..."
                              : "Select assignment PDF (.pdf)..."}
                        </span>
                        <Upload className="h-4 w-4 shrink-0 text-emerald-500" />
                        <input
                          type="file"
                          accept="application/pdf,.pdf"
                          onChange={(e) =>
                            handleFilePick(item._id, e.target.files?.[0])
                          }
                          className="hidden"
                        />
                      </label>
                    </div>

                    <div className="sm:col-span-4">
                      <input
                        type="text"
                        placeholder="Optional note for instructor..."
                        value={notesMap[item._id] || ""}
                        onChange={(e) =>
                          setNotesMap((prev) => ({
                            ...prev,
                            [item._id]: e.target.value,
                          }))
                        }
                        className="w-full rounded-xl border border-border/80 bg-background/90 px-3 py-2 text-xs text-foreground focus:border-emerald-500 focus:outline-none"
                      />
                    </div>

                    <div className="sm:col-span-3">
                      <Button
                        type="button"
                        disabled={!pickedFile || isUploading}
                        onClick={() => handleSubmitPdf(item._id)}
                        className="w-full rounded-xl bg-emerald-500 text-xs font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-50"
                      >
                        {isUploading ? (
                          <>
                            <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                            <span>
                              {cms.uploadingLabel || "Uploading PDF..."}
                            </span>
                          </>
                        ) : (
                          <span>
                            {sub
                              ? cms.resubmitLabel || "Resubmit PDF"
                              : cms.submitLabel || "Submit PDF"}
                          </span>
                        )}
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
