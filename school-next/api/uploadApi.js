const RAW_API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
const API_BASE_URL = RAW_API_BASE.endsWith("/api")
  ? RAW_API_BASE
  : `${RAW_API_BASE}/api`;

/**
 * Uploads an image file to the Express + Cloudinary endpoint (`POST /api/upload`),
 * with a clean local DataURL fallback if the backend is offline during frontend development.
 */
export async function uploadImageToCloudinary(
  file,
  folder = "institution/cms",
) {
  if (!file) {
    throw new Error("No file provided for upload.");
  }

  const MAX_BYTES = 8 * 1024 * 1024; // 8MB limit
  if (file.size > MAX_BYTES) {
    throw new Error("Image exceeds the 8MB maximum file size.");
  }

  const formData = new FormData();
  formData.append("file", file);
  formData.append("folder", folder);

  try {
    const token =
      typeof window !== "undefined"
        ? window.localStorage.getItem("institutional_admin_token") ||
          window.localStorage.getItem("admin_token")
        : null;

    const res = await fetch(`${API_BASE_URL}/upload`, {
      method: "POST",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    });

    if (res.ok) {
      const json = await res.json();
      const url = json?.url || json?.secure_url || json?.data?.url;
      if (url) {
        return {
          url,
          publicId:
            json?.publicId || json?.public_id || json?.data?.publicId || "",
        };
      }
    } else {
      const errJson = await res.json().catch(() => ({}));
      throw new Error(
        errJson?.message || `Upload failed with status ${res.status}`,
      );
    }
  } catch (err) {
    // If Express server is unreachable (network error), fall back to local preview URL
    if (err?.name === "TypeError" || err?.message?.includes("fetch")) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === "string") {
            resolve({
              url: reader.result,
              publicId: "",
              isLocalFallback: true,
            });
          } else {
            reject(new Error("Could not read local image file."));
          }
        };
        reader.onerror = () =>
          reject(new Error("Could not read local image file."));
        reader.readAsDataURL(file);
      });
    }
    throw err;
  }

  throw new Error("Failed to upload image.");
}
