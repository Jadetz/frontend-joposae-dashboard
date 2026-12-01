import { apiGet } from "./client.js";

// Ringkasan endpoints (task 26). period is one of PERIODS below; the API refuses anything else.
// useSectionData calls fetcher(signal, period).

export const PERIODS = [
  { value: "today", label: "Hari ini" },
  { value: "7d", label: "7 hari" },
  { value: "30d", label: "30 hari" },
];

export const DEFAULT_PERIOD = "7d";

// The value comes from PERIODS, never from what the admin typed, but it is encoded anyway.
const withPeriod = (path, period) =>
  `${path}?period=${encodeURIComponent(period)}`;

// Every number of the cards, plus period_start, period_end and generated_at
export const fetchSummary = (signal, period) =>
  apiGet(withPeriod("/api/stats/summary", period), { signal });

// One row per WIB day: date, closed, handed_off, active
export const fetchDaily = (signal, period) =>
  apiGet(withPeriod("/api/stats/daily", period), { signal });

// Closed sessions per last screen, largest first
export const fetchLastScreens = (signal, period) =>
  apiGet(withPeriod("/api/stats/last-screens", period), { signal });

// per_service and the 8 newest consultations of the period
export const fetchConsultationStats = (signal, period) =>
  apiGet(withPeriod("/api/stats/consultations", period), { signal });
