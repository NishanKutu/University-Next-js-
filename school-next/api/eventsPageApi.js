import { apiRequest } from "./client";

export const fetchEventsPageData = () => apiRequest("/api/pages/events");

export const updateEventsPageSection = (sectionKey, payload) =>
  apiRequest(`/api/pages/events/${sectionKey}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });

export const resetEventsPageData = () =>
  apiRequest("/api/pages/events/reset", { method: "POST" });
