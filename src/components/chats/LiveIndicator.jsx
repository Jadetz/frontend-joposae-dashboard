import { formatClock } from "../../lib/formatTime.js";

// "Live · 2 pelanggan lagi aktif", or "Nyambung ulang · putus sejak 10.30" while the socket is down.
// compact: the small chip of the phone chat screen. Live: a ring keeps spreading from the dot, so
// the dot beats. With animations switched off in the system, the ring stays in place and only fades
// in and out. No beat while the socket is down.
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
      <span aria-hidden="true" className="relative flex size-2.5 shrink-0">
        {live && (
          <span
            className={`absolute inset-0 animate-ping rounded-full opacity-75 motion-reduce:-inset-1 motion-reduce:animate-live-fade ${dot}`}
          />
        )}
        <span className={`relative size-2.5 rounded-full ${dot}`} />
      </span>
      <span className="font-extrabold">{label}</span>
      {detail && !compact && <span>{detail}</span>}
    </div>
  );
}

export default LiveIndicator;
