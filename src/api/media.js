import { apiDelete, apiPost } from "./client.js";

// Customer media (MD/kontrak-api-tahap-5.md section 4). The address is built here from the
// message id, a number, rather than taken from the API's media.url string.
export const mediaUrl = (messageId) => `/api/media/${Number(messageId)}`;

// Deletes the stored file of one message. Answers the message in the chat shape (now "deleted").
export const deleteMedia = (messageId) => apiDelete(mediaUrl(messageId));

// Bulk delete in two steps. The preview answers { cutoff, file_count, total_bytes } and changes nothing.
export const previewOldMedia = (olderThanDays) =>
  apiPost("/api/media/cleanup/preview", { older_than_days: olderThanDays });

// cutoff and expectedCount are the preview's own answer, sent back unchanged.
export const deleteOldMedia = (cutoff, expectedCount) =>
  apiPost("/api/media/cleanup", { cutoff, expected_count: expectedCount });
