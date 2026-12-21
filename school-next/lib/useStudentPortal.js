"use client";

import * as React from "react";
import { API_BASE_URL } from "@/lib/authSession";

export function useStudentPortal() {
  const [data, setData] = React.useState(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");
  const [reloadTick, setReloadTick] = React.useState(0);

  const refetch = React.useCallback(() => {
    setReloadTick((t) => t + 1);
  }, []);

  React.useEffect(() => {
    let active = true;

    async function loadOverview() {
      try {
        const res = await fetch(`${API_BASE_URL}/student/overview`, {
          cache: "no-store",
          credentials: "include",
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok || !json?.success) {
          throw new Error(json?.message || "Failed to load Student Portal");
        }
        if (active) {
          setData(json);
          setError("");
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to load student workspace");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadOverview();
    return () => {
      active = false;
    };
  }, [reloadTick]);

  const submitAssignment = React.useCallback(
    async ({ assignmentId, file, notes = "" }) => {
      if (!file) {
        throw new Error("Please select a PDF file first.");
      }
      if (
        file.type !== "application/pdf" &&
        !file.name.toLowerCase().endsWith(".pdf")
      ) {
        throw new Error("Only PDF (.pdf) files are accepted.");
      }

      const formData = new FormData();
      formData.append("file", file);

      const uploadRes = await fetch(`${API_BASE_URL}/upload/document`, {
        method: "POST",
        credentials: "include",
        body: formData,
      });
      const uploadJson = await uploadRes.json().catch(() => ({}));
      const pdfUrl =
        uploadJson?.url || uploadJson?.fileUrl || uploadJson?.data?.url;
      const pdfPublicId = uploadJson?.public_id || uploadJson?.publicId || "";

      if (!uploadRes.ok || !pdfUrl) {
        throw new Error(uploadJson?.message || "PDF upload failed");
      }

      const res = await fetch(
        `${API_BASE_URL}/student/assignments/${assignmentId}/submit`,
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            pdfUrl,
            pdfPublicId,
            fileName: file.name,
            notes,
          }),
        },
      );
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.success) {
        throw new Error(json?.message || "Failed to submit assignment");
      }

      refetch();
      return json;
    },
    [refetch],
  );

  const unsubmitAssignment = React.useCallback(
    async (assignmentId) => {
      const res = await fetch(
        `${API_BASE_URL}/student/assignments/${assignmentId}/submit`,
        {
          method: "DELETE",
          credentials: "include",
        },
      );
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.success) {
        throw new Error(json?.message || "Could not unsubmit assignment");
      }

      refetch();
      return json;
    },
    [refetch],
  );

  return {
    data,
    loading,
    error,
    refetch,
    submitAssignment,
    unsubmitAssignment,
  };
}
