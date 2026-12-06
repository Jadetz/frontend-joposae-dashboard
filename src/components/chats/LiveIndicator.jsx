import { formatClock } from "../../lib/formatTime.js";

// "Live · 2 pelanggan lagi aktif", or "Nyambung ulang · putus sejak 10.30" while the socket is down.
// compact: the small chip of the phone chat screen.
function LiveIndicator({ status, downSince, activeCount, compact = false }) {
  const live = status === "live";
  let label = "Menyambung…";
  let detail = null;
  if (live) {
    label = "Live";
    detail =
      activeCount === null ? null : `${activeCount} pelanggan lagi aktif`;
  } else if (status === "reconnecting") {
    label = "Nyambung ulang";
    detail = downSince ? `putus sejak ${formatClock(downSince)}` : null;
  }
  const tone = live
    ? "border-success-line bg-success-soft text-success-ink"
    : "border-warning-line bg-warning-banner text-warning-body";
  const dot = live ? "bg-dot-live" : "bg-dot-reconnecting";

  return (
    <div
      role="status"
      className={`inline-flex items-center gap-2.5 rounded-xl border ${tone} ${
        compact ? "px-2.5 py-1 text-xs" : "px-3.5 py-2.5 text-sm"
      }`}
    >
      <span
        aria-hidden="true"
        className={`size-2.5 shrink-0 rounded-full ${dot}`}
      />
      <span className="font-extrabold">{label}</span>
      {detail && !compact && <span>{detail}</span>}
    </div>
  );
}

export default LiveIndicator;
