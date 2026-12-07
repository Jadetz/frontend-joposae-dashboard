import { PERIODS } from "../../api/stats.js";

// Hari ini / 7 hari / 30 hari, top right of Ringkasan. Same look as the Konsultasi filter.
// periods: fewer choices where not all of them make sense (the unanswered questions on FAQ).
// The choice lives in page state, not the URL: AppLayout remounts the page on every URL change,
// and a remount would drop the old numbers instead of dimming them.
// Phones: full width, three equal buttons (ringkasan-hp.png).
function PeriodPicker({ periods = PERIODS, value, onChange }) {
  return (
    <div
      role="group"
      aria-label="Pilih periode"
      className="flex w-full gap-1 rounded-xl bg-track p-1 inset-shadow-track sm:inline-flex sm:w-auto"
    >
      {periods.map((period) => (
        <button
          key={period.value}
          type="button"
          aria-pressed={value === period.value}
          onClick={() => onChange(period.value)}
          className={`min-h-10 flex-1 rounded-lg px-4 text-sm font-semibold whitespace-nowrap text-navy sm:flex-none ${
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
