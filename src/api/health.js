import { apiGet, apiPatch } from "./client.js";

// Kesehatan sistem endpoints (task 24). Every one needs a signed-in admin.
// The page shows the last 24 hours, the same window the brief gives the error list and the strip.
const HOURS = 24;

// Bot connection and heartbeat. Ringkasan uses it too, for its banner.
export const fetchBotHealth = (signal) => apiGet("/api/health/bot", { signal });

// Database, sweeper, frozen count, closures, timeouts and data checks.
export const fetchHealthOverview = (signal) =>
  apiGet("/api/health/overview", { signal });

// Media size, disk space, files that were not kept, and the last deletion.
export const fetchMediaStorage = (signal) =>
  apiGet("/api/health/media", { signal });

export const fetchFrozenSessions = (signal) =>
  apiGet("/api/health/frozen-sessions", { signal });

export const fetchConnectionHistory = (signal) =>
  apiGet(`/api/health/connection?hours=${HOURS}`, { signal });

// The list per code. Level and source are filtered on the page, so the tabs need no new request.
export const fetchErrorSummaries = (signal) =>
  apiGet(`/api/health/errors?hours=${HOURS}`, { signal });

// The code comes from the list above; encodeURIComponent keeps it one path segment whatever it holds.
export const fetchErrorDetail = (code, signal) =>
  apiGet(`/api/health/errors/${encodeURIComponent(code)}?hours=${HOURS}`, {
    signal,
  });

// Marks every unchecked row of the code. The API takes the admin from the session, not from here.
export const resolveErrorCode = (code) =>
  apiPatch(`/api/health/errors/${encodeURIComponent(code)}/resolve`);
