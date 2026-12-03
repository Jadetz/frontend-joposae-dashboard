import { ApiError } from "./client.js";

// TEMPORARY (stage 4). The server endpoints of tasks 33–37 are written at the same time as these
// pages, so a page can be opened before its endpoint exists. Until then the server answers either
// 404 api.route_not_found (no route yet) or the old stage-1 shape (GET /api/services, /api/faqs).
// Both become one error code, so the page shows "waiting for the server" instead of a broken list.
// Remove this file and its callers once every stage-4 endpoint is merged.
export const SERVER_NOT_READY = "dashboard.server_not_ready";

const NOT_READY_MESSAGE = "Fitur ini menunggu server tahap 4.";

const notReady = () =>
  new ApiError(NOT_READY_MESSAGE, { code: SERVER_NOT_READY });

// Runs the request; isStage4Shape(data) says whether the answer has the stage-4 fields.
export async function requireStage4(request, isStage4Shape) {
  let data;
  try {
    data = await request;
  } catch (error) {
    if (error instanceof ApiError && error.code === "api.route_not_found") {
      throw notReady();
    }
    throw error;
  }
  if (!isStage4Shape(data)) {
    throw notReady();
  }
  return data;
}

// For lists: an array whose rows all carry the given field.
export const everyRowHas = (field) => (data) =>
  Array.isArray(data) && data.every((row) => Object.hasOwn(row, field));
