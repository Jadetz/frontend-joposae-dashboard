import { CLOSED_BY, originText } from "../../lib/chatLabels.js";
import { formatClock, formatDayHeading } from "../../lib/formatTime.js";

// The lines between bubbles: a new day, a session starting, a session ending (percakapan-live.png).
function Rule({ tone }) {
  return <span aria-hidden="true" className={`h-px flex-1 ${tone}`} />;
}

function TimelineLine({ row }) {
  if (row.kind === "day") {
    return (
      <div className="flex justify-center pt-1.5">
        <span className="rounded-full bg-divider-timeline px-3 py-1 text-xs font-bold text-secondary">
          {formatDayHeading(row.time)}
        </span>
      </div>
    );
  }

  if (row.kind === "end") {
    const { session } = row;
    const label =
      session.status === "handed_off" ? "dialihkan ke admin" : "selesai di bot";
    const closedBy = CLOSED_BY[session.closed_by];
    return (
      <div className="flex items-center gap-2.5 pt-1 pb-2.5">
        <Rule tone="bg-line" />
        <span className="flex flex-wrap items-center justify-center gap-x-2 rounded-2xl bg-neutral-soft px-3 py-1 text-center text-xs text-secondary ring-1 ring-neutral-line ring-inset">
          <strong className="text-heading">#{session.id} selesai</strong>
          {label}
          {closedBy && ` · ${closedBy} ${formatClock(session.ended_at)}`}
        </span>
        <Rule tone="bg-line" />
      </div>
    );
  }

  // Start of a session. Unknown session (older than the 50 the detail lists): just its number.
  const { session } = row;
  const resumed = session?.origin === "resumed";
  return (
    <div className="flex items-center gap-2.5 py-1">
      <Rule tone={resumed ? "bg-warning-line" : "bg-line"} />
      <span
        className={`flex flex-wrap items-center justify-center gap-x-2 rounded-2xl px-3 py-1 text-center text-xs ring-1 ring-inset ${
          resumed
            ? "bg-warning-soft text-warning-ink ring-warning-line"
            : "bg-card text-secondary ring-line"
        }`}
      >
        <strong className={resumed ? "" : "text-heading"}>
          Sesi #{row.sessionId}
        </strong>
        {session &&
          `${originText(session)} · ${formatClock(session.started_at)}`}
      </span>
      <Rule tone={resumed ? "bg-warning-line" : "bg-line"} />
    </div>
  );
}

export default TimelineLine;
