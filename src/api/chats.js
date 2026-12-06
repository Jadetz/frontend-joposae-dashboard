import { apiGet } from "./client.js";

// Live chat, read only (MD/kontrak-api-tahap-5.md section 3). Values from the page go through
// URLSearchParams, so a search word can never break out of its query parameter.

// One page of contact cards. filter: "all" | "active" | "handed_off".
// cursor: next_cursor of the previous page, or null for the first page.
export const fetchChats = ({ filter, cursor }, signal) => {
  const params = new URLSearchParams({ filter });
  if (cursor) {
    params.set("before_at", cursor.before_at);
    params.set("before_id", String(cursor.before_id));
  }
  return apiGet(`/api/chats?${params}`, { signal });
};

// Name, or 4+ digits of the number. The API checks the length (2-50) again.
export const searchChats = (query, signal) =>
  apiGet(`/api/chats/search?${new URLSearchParams({ q: query })}`, {
    signal,
  });

export const fetchChatDetail = (contactId, signal) =>
  apiGet(`/api/chats/${Number(contactId)}`, { signal });

// before: older than that message id (scrolling up), 50 at a time.
// after: newer than it (catching up after a reconnect), 100 at a time, the most the API gives.
export const fetchMessages = (contactId, { before, after } = {}, signal) => {
  const params = new URLSearchParams();
  if (before) {
    params.set("before", String(before));
  }
  if (after) {
    params.set("after", String(after));
    params.set("limit", "100");
  }
  return apiGet(`/api/chats/${Number(contactId)}/messages?${params}`, {
    signal,
  });
};
