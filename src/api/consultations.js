import { apiGet, apiPatch, apiPost } from "./client.js";

// Konsultasi endpoints (MD/kontrak-api-tahap-8.md section 3). Phone numbers arrive masked; only
// createChatLink returns a full one, inside the wa.me address.

// { consultations, counts, limits }, newest first. The page filters by status and source.
export const fetchConsultations = (signal) =>
  apiGet("/api/consultations", { signal });

// One consultation with its wa.me text and status history. Argument order of useSectionData.
export const fetchConsultation = (signal, id) =>
  apiGet(`/api/consultations/${Number(id)}`, { signal });

// kind: "open" (an empty chat) or "greet" (a greeting filled in, not sent). Returns { url }.
export const createChatLink = (id, kind) =>
  apiPost(`/api/consultations/${Number(id)}/chat-link`, { kind });

// Added by an admin, so it starts as Sedang ditangani. serviceKey: null for a general one.
export const createConsultation = (conversationId, serviceKey) =>
  apiPost("/api/consultations", {
    conversation_id: conversationId,
    service_key: serviceKey,
  });

// status: "pending", "closed" or "cancelled". cancelReason only goes with "cancelled".
// The server checks the transition again; the buttons only offer the allowed ones.
export const updateConsultationStatus = (id, status, cancelReason) =>
  apiPatch(
    `/api/consultations/${Number(id)}/status`,
    status === "cancelled"
      ? { status, cancel_reason: cancelReason }
      : { status },
  );
