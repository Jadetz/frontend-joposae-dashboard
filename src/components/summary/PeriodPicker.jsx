import { PERIODS } from "../../api/stats.js";

// Hari ini / 7 hari / 30 hari, top right of Ringkasan. Same look as the Konsultasi filter.
// The choice lives in page state, not the URL: AppLayout remounts the page on every URL change,
// and a remount would drop the old numbers instead of dimming them.
function PeriodPicker({ value, onChange }) {
  return (
    <div
      role="group"
      aria-label="Pilih periode"
      className="inline-flex gap-1 rounded-xl bg-track p-1 inset-shadow-track"
    >
      {PERIODS.map((period) => (
        <button
          key={period.value}
          type="button"
          aria-pressed={value === period.value}
          onClick={() => onChange(period.value)}
          className={`min-h-10 rounded-lg px-4 text-sm font-semibold whitespace-nowrap text-navy ${
            value === period.value ? "bg-brand" : ""
          }`}
        >
          {period.label}
        </button>
      ))}
    </div>
  );
}

export default PeriodPicker;
