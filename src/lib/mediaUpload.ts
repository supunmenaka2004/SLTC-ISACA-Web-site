import { MediaAsset } from "@/server/db/schema";

const MAX_UPLOAD_SIZE_BYTES = 5 * 1024 * 1024;
const VALID_IMAGE_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/svg+xml",
  "image/x-icon",
];

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result;
      if (typeof result === "string" && result) {
        resolve(result);
      } else {
        reject(new Error("Failed to read image file."));
      }
    };
    reader.onerror = () => reject(new Error("Error reading file."));
    reader.readAsDataURL(file);
  });
}

/**
 * Validates and uploads a browser image File to /api/admin/media, returning the stored asset URL.
 */
export async function uploadImageFile(
  file: File,
  category: MediaAsset["category"] = "general",
  altText?: string
): Promise<string> {
  if (file.size > MAX_UPLOAD_SIZE_BYTES) {
    throw new Error("File exceeds 5MB limit. Please choose a smaller image.");
  }

  if (file.type && !VALID_IMAGE_TYPES.includes(file.type)) {
    throw new Error("Supported formats: JPG, PNG, WebP, SVG, ICO");
  }

  const base64Data = await readFileAsDataUrl(file);
  const res = await fetch("/api/admin/media", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      base64Data,
      filename: file.name,
      altText: altText || file.name.replace(/\.[^/.]+$/, ""),
      category,
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || "Upload failed");
  }
  if (!data.asset?.url) {
    throw new Error("Upload failed to return URL.");
  }

  return data.asset.url as string;
}
