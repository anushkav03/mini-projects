// Shared by the client (pre-upload check) and the server action. Keep MAX_UPLOAD_MB below
// experimental.serverActions.bodySizeLimit in next.config.ts.
// Gemini's documented inline-image limit is 20 MB per request and base64 adds a third, so ~14 MB.
export const MAX_UPLOAD_MB = 14;
// Below this, a scanned row is highlighted and starts unticked.
export const LOW_CONFIDENCE = 0.6;
export const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"];

/** Returns a user-facing error for an unusable upload, or null if it's fine. */
export function photoError(photo: FormDataEntryValue | null): string | null {
  if (!(photo instanceof File) || photo.size === 0) return "Choose a photo first.";
  if (!ACCEPTED_TYPES.includes(photo.type)) return "Use a JPEG, PNG, WebP or HEIC image.";
  if (photo.size > MAX_UPLOAD_MB * 1024 * 1024) return `That photo is too large (max ${MAX_UPLOAD_MB} MB).`;
  return null;
}
