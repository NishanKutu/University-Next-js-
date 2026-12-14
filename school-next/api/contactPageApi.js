import { apiRequest } from "./client";

export const fetchContactPageData = () => apiRequest("/api/pages/contact");

export const updateContactPageSection = (sectionKey, payload) =>
  apiRequest(`/api/pages/contact/${sectionKey}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });

export const resetContactPageData = () =>
  apiRequest("/api/pages/contact/reset", { method: "POST" });

export const submitContactInquiry = (formData) =>
  apiRequest("/api/pages/contact/inquiries", {
    method: "POST",
    body: JSON.stringify({ formData }),
  });

export const fetchContactInquiries = () =>
  apiRequest("/api/pages/contact/inquiries");

export const updateInquiryStatus = (id, status) =>
  apiRequest(`/api/pages/contact/inquiries/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });

export const deleteContactInquiry = (id) =>
  apiRequest(`/api/pages/contact/inquiries/${id}`, {
    method: "DELETE",
  });
