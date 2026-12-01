import {
  formatClock,
  formatDuration,
  minutesBetween,
} from "../../lib/formatTime.js";
import Card from "../Card.jsx";
import SectionBody from "../SectionBody.jsx";
import Skeleton from "../Skeleton.jsx";

const HOUR = 60 * 60 * 1000;
// Time labels under the strip, every 6 hours from the left edge
const TICK_HOURS = [0, 6, 12, 18, 24];
// The newest outages listed under the strip
const LISTED_OUTAGES = 5;

// open = connected. close and connecting both mean the bot cannot reply. No event yet = unknown.
const kindOf = (state) => {
  if (state === null) {
    return "unknown";
  }
  return state === "open" ? "on" : "off";
};

// Cuts the window [since, now] into spans of one kind, oldest first.
// "previous" is the last event before the window, so the left edge has a known state (brief, celah 6).
// An "off" span keeps the reason code of the close that started it.
const buildSpans = (data, now) => {
  const start = new Date(data.since).getTime();
  const end = now.getTime();
  const spans = [];
  let kind = kindOf(data.previous?.state ?? null);
  let reason = data.previous?.reason_code ?? null;
  let from = start;

  const endSpan = (to) => {
    if (to <= from) {
      return;
    }
    const last = spans.at(-1);
    if (last && last.kind === kind) {
      last.to = to;
      last.reason = last.reason ?? reason;
    } else {
      spans.push({ kind, reason, from, to });
    }
  };

  for (const event of data.events) {
    const at = new Date(event.created_at).getTime();
    endSpan(at);
    kind = kindOf(event.state);
    reason = event.reason_code;
    from = Math.max(at, start);
  }
  endSpan(end);
  return { start, end, spans };
};

function StripBody({ data, now }) {
  const { start, end, spans } = buildSpans(data, now);
  const length = end - start;
  const outages = spans.filter((span) => span.kind === "off");
  const totalOffMinutes = outages.reduce(
    (sum, span) => sum + minutesBetween(span.from, span.to),
    0,
  );
  const position = (time) => ((time - start) / length) * 100;

  if (spans.every((span) => span.kind === "unknown")) {
    return (
      <p className="rounded-lg bg-sunken p-4 text-sm text-muted inset-shadow-sunken">
        Belum ada catatan koneksi WA dalam 24 jam terakhir.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-muted">
        {outages.length === 0
          ? "Tidak pernah putus"
          : `Putus ${outages.length} kali · total ${formatDuration(totalOffMinutes)}`}
      </p>
      {/* Drawn for the eye only; the outage list below carries the same facts as text. */}
      <div aria-hidden="true">
        <div className="relative h-6 overflow-hidden rounded-md bg-track">
          {spans
            .filter((span) => span.kind !== "unknown")
            .map((span) => (
              <span
                key={span.from}
                className={`absolute inset-y-0 ${
                  span.kind === "on" ? "bg-strip-on" : "min-w-1 bg-strip-off"
                }`}
                style={{
                  left: `${position(span.from)}%`,
                  width: `${position(span.to) - position(span.from)}%`,
                }}
              />
            ))}
        </div>
        <div className="relative mt-1.5 h-4 text-xs text-muted">
          {TICK_HOURS.map((hours) => {
            const time = start + hours * HOUR;
            const align =
              hours === 0
                ? ""
                : hours === 24
                  ? "-translate-x-full"
                  : "-translate-x-1/2";
            return (
              <span
                key={hours}
                className={`absolute ${align}`}
                style={{ left: `${position(time)}%` }}
              >
                {formatClock(time)}
              </span>
            );
          })}
        </div>
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-secondary">
        <span className="flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="size-2.5 rounded-sm bg-strip-on"
          />
          Tersambung
        </span>
        <span className="flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="size-2.5 rounded-sm bg-strip-off"
          />
          Putus
        </span>
      </div>
      {outages.length > 0 && (
        <ul className="flex flex-col gap-1 text-sm">
          {outages
            .slice(-LISTED_OUTAGES)
            .reverse()
            .map((span) => (
              <li key={span.from}>
                Putus {formatClock(span.from)}
                {span.reason !== null && `, kode ${span.reason}`}
                {span.to === end
                  ? ", belum tersambung lagi"
                  : `, tersambung lagi ${formatClock(span.to)}`}
              </li>
            ))}
        </ul>
      )}
    </div>
  );
}

// GET /api/health/connection?hours=24, drawn as one strip from 24 hours ago to the moment it loaded.
function ConnectionStrip({ section }) {
  return (
    <Card title="Koneksi WA 24 jam terakhir">
      <SectionBody
        section={section}
        title="Koneksi WA"
        skeleton={<Skeleton className="h-6 w-full" />}
      >
        {(data) => <StripBody data={data} now={section.loadedAt} />}
      </SectionBody>
    </Card>
  );
}

export default ConnectionStrip;
