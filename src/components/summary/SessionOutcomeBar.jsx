import { percent } from "../../lib/percent.js";

// Below this share a segment is too narrow for its percent label; the legend still has it.
const MIN_LABEL_SHARE = 12;

// One 100% bar: closed (selesai di bot) and handed_off (dialihkan ke admin) out of the finished
// sessions, from GET /api/stats/summary. Active sessions are left out because they have no result yet.
// White on chart-resolved is only 2.43:1, so its label is bold, 16 px, with text-shadow-bar (index.css).
function SessionOutcomeBar({ conversations }) {
  const { closed, handed_off: handedOff, finished } = conversations;
  if (finished === 0) {
    return (
      <p className="rounded-lg bg-sunken p-4 text-sm text-muted inset-shadow-sunken">
        Belum ada sesi yang ditutup pada periode ini.
      </p>
    );
  }
  const closedShare = percent(closed, finished);
  const handedOffShare = 100 - closedShare;
  const segments = [
    {
      key: "closed",
      share: closedShare,
      count: closed,
      label: "Selesai di bot",
      className: "bg-chart-resolved text-shadow-bar",
    },
    {
      key: "handed_off",
      share: handedOffShare,
      count: handedOff,
      label: "Dialihkan ke admin",
      className: "bg-chart-handed-off",
    },
  ];

  return (
    <div className="flex flex-col gap-2.5">
      <div
        aria-hidden="true"
        className="flex h-8 gap-0.5 overflow-hidden rounded-md"
      >
        {segments
          .filter((segment) => segment.share > 0)
          .map((segment) => (
            <span
              key={segment.key}
              className={`flex items-center px-2.5 text-base font-bold text-white ${segment.className}`}
              style={{ width: `${segment.share}%` }}
            >
              {segment.share >= MIN_LABEL_SHARE && `${segment.share}%`}
            </span>
          ))}
      </div>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-secondary">
        {segments.map((segment) => (
          <li key={segment.key} className="flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className={`size-2.5 rounded-sm ${segment.className}`}
            />
            {segment.label} · {segment.count} ({segment.share}%)
          </li>
        ))}
      </ul>
    </div>
  );
}

export default SessionOutcomeBar;
