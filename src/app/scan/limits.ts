// Shared by the client (pre-upload checks) and the server action. Keep in sync
// with experimental.serverActions.bodySizeLimit in next.config.ts.
export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
export const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"];
// Long edge after client-side downscale. Spine text stays legible at this size.
export const MAX_DIMENSION = 2000;
