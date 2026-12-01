// Whole-number percent of part in whole, or null when whole is 0 (nothing to divide by).
// The API sends counts only, so the base ("29 dari 40") can be shown next to every percent.
export const percent = (part, whole) =>
  whole === 0 ? null : Math.round((part / whole) * 100);
