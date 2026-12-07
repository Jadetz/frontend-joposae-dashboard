import { apiGet, apiPatch, apiPost, apiPut } from "./client.js";

// FAQ endpoints (MD/kontrak-api-tahap-4.md section 3). service_id null = FAQ umum.

// Every FAQ, active and inactive. The stage-1 list had no id, so a row without one is the old server.
export const fetchFaqs = (signal) => apiGet("/api/faqs", { signal });

// What customers asked and the bot could not answer: [{ text, count, last_asked_at }], most frequent
// first. period: "7d" or "30d". Argument order of useSectionData.
export const fetchUnansweredQuestions = (signal, period) =>
  apiGet(`/api/faqs/unanswered?${new URLSearchParams({ period })}`, { signal });

// data: { service_id, question, answer, is_active }
export const createFaq = (data) => apiPost("/api/faqs", data);

// data: { service_id, question, answer, expected_updated_at }
export const updateFaq = (id, data) =>
  apiPatch(`/api/faqs/${Number(id)}`, data);

export const setFaqActive = (id, isActive, expectedUpdatedAt) =>
  apiPatch(`/api/faqs/${Number(id)}/active`, {
    is_active: isActive,
    expected_updated_at: expectedUpdatedAt,
  });

// ids: every FAQ id of that service (or of FAQ umum when serviceId is null), in the new order
export const reorderFaqs = (serviceId, ids) =>
  apiPut("/api/faqs/order", { service_id: serviceId, ids });
