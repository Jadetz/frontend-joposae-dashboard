import { apiDelete } from "./client.js";

// Customer media (MD/kontrak-api-tahap-5.md section 4). The address is built here from the
// message id, a number, rather than taken from the API's media.url string.
export const mediaUrl = (messageId) => `/api/media/${Number(messageId)}`;

// Deletes the stored file of one message. Answers the message in the chat shape (now "deleted").
export const deleteMedia = (messageId) => apiDelete(mediaUrl(messageId));
