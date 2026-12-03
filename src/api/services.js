import { apiGet, apiPatch, apiPost, apiPut } from "./client.js";
import { everyRowHas, requireStage4 } from "./stage4.js";

// Layanan endpoints (MD/kontrak-api-tahap-4.md section 2). Every one needs a signed-in admin.
// Ids come from the server's own list, and Number() keeps a path segment a plain number.

// Every service, active and inactive, in menu order. faq_count only exists from stage 4.
export const fetchServices = (signal) =>
  requireStage4(apiGet("/api/services", { signal }), everyRowHas("faq_count"));

// data: { service_key, name, summary, description, is_active }
export const createService = (data) => apiPost("/api/services", data);

// data: { name, summary, description, expected_updated_at }. service_key cannot change.
export const updateService = (id, data) =>
  apiPatch(`/api/services/${Number(id)}`, data);

export const setServiceActive = (id, isActive, expectedUpdatedAt) =>
  apiPatch(`/api/services/${Number(id)}/active`, {
    is_active: isActive,
    expected_updated_at: expectedUpdatedAt,
  });

// ids: every service id, in the new order
export const reorderServices = (ids) => apiPut("/api/services/order", { ids });
