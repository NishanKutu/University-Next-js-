import { apiRequest } from "./client";


// export const fetchHomePageData = () => apiRequest("/api/pages/home");

export const fetchHomePageData = () =>
  apiRequest("/api/pages/home", { cache: "no-store" });

export const updateHomePageSection = (sectionKey, payload) =>
  apiRequest(`/api/pages/home/${sectionKey}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });

export const resetHomePageData = () =>
  apiRequest("/api/pages/home/reset", { method: "POST" });
