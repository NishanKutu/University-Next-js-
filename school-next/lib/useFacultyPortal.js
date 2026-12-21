"use client";

import * as React from "react";
import { API_BASE_URL } from "@/lib/authSession";

export function useFacultyPortal() {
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
        const res = await fetch(`${API_BASE_URL}/faculty/overview`, {
          cache: "no-store",
          credentials: "include",
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok || !json?.success) {
          throw new Error(json?.message || "Failed to load Faculty Portal");
        }
        if (active) {
          setData(json);
          setError("");
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to load faculty workspace");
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

  const request = React.useCallback(
    async (path, options = {}) => {
      const res = await fetch(`${API_BASE_URL}${path}`, {
        ...options,
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          ...(options.headers || {}),
        },
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.success) {
        throw new Error(json?.message || "Request failed");
      }
      refetch();
      return json;
    },
    [refetch],
  );

  const createAssignment = React.useCallback(
    (payload) =>
      request("/faculty/assignments", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
    [request],
  );

  const updateAssignment = React.useCallback(
    (assignmentId, payload) =>
      request(`/faculty/assignments/${assignmentId}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      }),
    [request],
  );

  const deleteAssignment = React.useCallback(
    (assignmentId) =>
      request(`/faculty/assignments/${assignmentId}`, {
        method: "DELETE",
      }),
    [request],
  );

  const gradeSubmission = React.useCallback(
    (submissionId, { marksAwarded, feedback }) =>
      request(`/faculty/submissions/${submissionId}/grade`, {
        method: "PATCH",
        body: JSON.stringify({ marksAwarded, feedback }),
      }),
    [request],
  );

  const createAnnouncement = React.useCallback(
    (payload) =>
      request("/faculty/announcements", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
    [request],
  );

  const updateAnnouncement = React.useCallback(
    (announcementId, payload) =>
      request(`/faculty/announcements/${announcementId}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      }),
    [request],
  );

  const deleteAnnouncement = React.useCallback(
    (announcementId) =>
      request(`/faculty/announcements/${announcementId}`, {
        method: "DELETE",
      }),
    [request],
  );

  return {
    data,
    loading,
    error,
    refetch,
    createAssignment,
    updateAssignment,
    deleteAssignment,
    gradeSubmission,
    createAnnouncement,
    updateAnnouncement,
    deleteAnnouncement,
  };
}
