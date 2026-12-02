import { apiGet } from "./client.js";

// The two sidebar numbers (task 29): consultations_waiting and critical_unresolved
export const fetchNavBadges = (signal) => apiGet("/api/nav/badges", { signal });
