import { apiGet, apiPatch } from "./client.js";

// All consultations, newest first. The page filters them by status.
export const fetchConsultations = (signal) =>
  apiGet("/api/consultations", { signal });

// status: "pending", "closed" or "cancelled". cancelReason only goes with "cancelled".
// The server checks the transition again; the buttons only offer the allowed ones.
export const updateConsultationStatus = (id, status, cancelReason) =>
  apiPatch(
    `/api/consultations/${Number(id)}/status`,
    status === "cancelled"
      ? { status, cancel_reason: cancelReason }
      : { status },
  );
