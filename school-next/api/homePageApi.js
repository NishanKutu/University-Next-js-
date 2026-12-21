import { apiRequest } from "./client";

export const fetchHomePageData = () =>
  apiRequest("/api/pages/home", { cache: "no-store" });
