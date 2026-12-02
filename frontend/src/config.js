// Frontend configuration. Every VITE_* value is public (bundled into the browser code),
// so only non-secret settings such as the API address belong here.

const rawOrigin = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';

// Backend origin without a trailing slash, e.g. http://localhost:3000
export const API_ORIGIN = rawOrigin.replace(/\/+$/, '');

// Base URL used by the shared Axios instance.
export const API_BASE_URL = `${API_ORIGIN}/api/v1`;

// Must match the backend upload rules (UPLOAD_MAX_SIZE_MB and the allowed image types).
export const MAX_PICTURE_SIZE_BYTES = 2 * 1024 * 1024;
export const ALLOWED_PICTURE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

/**
 * The API stores a picture as a path such as "/uploads/<uuid>.png".
 * Returns the full URL to show it in an <img>, or null when there is no picture.
 */
export function pictureUrl(path) {
  if (!path) return null;
  if (/^https?:\/\//i.test(path)) return path;
  return `${API_ORIGIN}${path.startsWith('/') ? '' : '/'}${path}`;
}
