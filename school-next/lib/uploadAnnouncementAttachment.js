import { API_BASE_URL } from "@/lib/authSession";

// Uploads one announcement attachment (image, PDF, or document) to the backend.
// Returns the fields that are saved on the announcement document.
export async function uploadAnnouncementAttachment(file) {
  if (!file) return null;

  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(`${API_BASE_URL}/upload/announcement`, {
    method: "POST",
    credentials: "include",
    body: formData,
  });

  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json?.success || !json?.url) {
    throw new Error(json?.message || "Attachment upload failed.");
  }

  return {
    attachmentUrl: json.url,
    attachmentPublicId: json.public_id || "",
    attachmentName: json.fileName || file.name || "attachment",
    attachmentType: json.attachmentType || "",
  };
}
