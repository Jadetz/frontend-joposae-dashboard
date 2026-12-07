import { percent } from "../../lib/percent.js";

// The ring is drawn with pathLength 100, so a segment's length is simply its percent.
// GAP is the white space between two segments, in the same unit.
const GAP = 1.2;

// Donut of closed (selesai di bot) and handed_off (dialihkan ke admin) out of the finished
// sessions, from GET /api/stats/summary. Active sessions are left out: they have no result yet.
// Every number is also written beside the ring, so the drawing is hidden from screen readers.
function SessionOutcomeDonut({ conversations }) {
  const { closed, handed_off: handedOff, finished } = conversations;
  if (finished === 0) {
    return (
      <p className="rounded-lg bg-sunken p-4 text-sm text-muted inset-shadow-sunken">
        Belum ada sesi yang ditutup pada periode ini.
      </p>
    );
  }
  const closedShare = percent(closed, finished);
  const segments = [
    {
      key: "closed",
      label: "Selesai di bot",
      count: closed,
      share: closedShare,
      start: 0,
      strokeClass: "stroke-chart-resolved",
      dotClass: "bg-chart-resolved",
    },
    {
      key: "handed_off",
      label: "Dialihkan ke admin",
      count: handedOff,
      share: 100 - closedShare,
      start: closedShare,
      strokeClass: "stroke-chart-handed-off",
      dotClass: "bg-chart-handed-off",
    },
  ];
  const drawn = segments.filter((segment) => segment.share > 0);
  // A full ring has no neighbour to keep a gap from
  const gap = drawn.length > 1 ? GAP : 0;

  return (
    <div className="flex flex-wrap items-center justify-center gap-x-7 gap-y-4">
      <div className="relative size-40 shrink-0">
        {/* Turned a quarter back, so the first segment starts at twelve o'clock */}
        <svg
          aria-hidden="true"
          viewBox="0 0 100 100"
          fill="none"
          className="size-full -rotate-90"
        >
          {drawn.map((segment) => (
            <circle
              key={segment.key}
              cx="50"
              cy="50"
              r="41"
              pathLength="100"
              strokeWidth="16"
              strokeDasharray={`${Math.max(segment.share - gap, 0.5)} 100`}
              strokeDashoffset={-(segment.start + gap / 2)}
              className={segment.strokeClass}
            />
          ))}
        </svg>
        <p className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-extrabold text-heading">
            {finished}
          </span>
          <span className="text-xs text-muted">sesi</span>
        </p>
      </div>
      <ul className="flex flex-col gap-3.5">
        {segments.map((segment) => (
          <li key={segment.key} className="flex items-start gap-2.5">
            <span
              aria-hidden="true"
              className={`mt-1 size-3 shrink-0 rounded-sm ${segment.dotClass}`}
            />
            <span>
              <span className="block text-sm text-secondary">
                {segment.label}
              </span>
              <span className="text-xl font-extrabold text-heading">
                {segment.share}%
              </span>{" "}
              <span className="text-sm text-muted">{segment.count} sesi</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default SessionOutcomeDonut;
