import { http } from "../api";
import { USE_MOCK } from "../config";
import { readFileAsDataUrl } from "../utils";
import type { MediaAsset } from "../types";

const MAX_IMAGE_MB = 5;
const MAX_VIDEO_MB = 100;
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/svg+xml", "image/x-icon", "image/vnd.microsoft.icon"];
const VIDEO_TYPES = ["video/mp4", "video/webm", "video/quicktime"];

export function validateFile(file: File, kind: "image" | "video"): string | null {
  const allowed = kind === "image" ? IMAGE_TYPES : VIDEO_TYPES;
  const maxMb = kind === "image" ? MAX_IMAGE_MB : MAX_VIDEO_MB;
  if (!allowed.includes(file.type)) {
    return kind === "image" ? "Only JPG, PNG, WEBP, GIF, SVG or ICO images are allowed." : "Only MP4, WEBM or MOV videos are allowed.";
  }
  if (file.size > maxMb * 1024 * 1024) return `File is too large (max ${maxMb} MB).`;
  return null;
}

export const uploadService = {
  /**
   * POST /uploads  (multipart/form-data: file, folder)
   * Backend uploads to Cloudinary and returns { url, publicId, type }.
   */
  async upload(file: File, kind: "image" | "video", folder = "baig-tours"): Promise<MediaAsset> {
    const err = validateFile(file, kind);
    if (err) throw new Error(err);

    if (USE_MOCK) {
      const url = await readFileAsDataUrl(file);
      return { url, publicId: `demo/${Date.now()}`, type: kind };
    }
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", folder);
    const res = await http.upload<MediaAsset>("/uploads", fd);
    return { ...res.data, type: kind };
  },

  /** DELETE /uploads?publicId=...  - optional cleanup of a Cloudinary asset */
  async remove(publicId?: string, type: "image" | "video" = "image"): Promise<void> {
    if (USE_MOCK || !publicId) return;
    await http.delete(`/uploads?publicId=${encodeURIComponent(publicId)}&type=${type}`);
  },
};
