import {
  CANCEL_REASONS,
  CONSULTATION_STATUSES,
} from "../../lib/consultationStatus.js";
import { formatDayClock } from "../../lib/formatTime.js";

// "bot", the admin's name, or "lewat database" for a change made outside the dashboard
const actorOf = (entry) => {
  if (entry.by !== null) {
    return entry.by.name;
  }
  return entry.source === "bot" ? "bot" : "lewat database";
};

// Every status the consultation has had, oldest first; the first line is its creation.
function StatusHistory({ history }) {
  return (
    <ol className="flex flex-col gap-2">
      {/* Entries have no id and are only ever added at the end, so the index is a stable key */}
      {history.map((entry, index) => (
        <li key={index} className="flex justify-between gap-3">
          <span className="min-w-0 wrap-break-word">
            <span className="font-semibold text-heading">
              {CONSULTATION_STATUSES[entry.status]?.label ?? entry.status}
            </span>{" "}
            · {actorOf(entry)}
            {entry.cancel_reason && (
              <span className="block text-xs text-muted">
                Alasan:{" "}
                {CANCEL_REASONS[entry.cancel_reason] ?? entry.cancel_reason}
              </span>
            )}
          </span>
          <span className="shrink-0 text-muted">
            {formatDayClock(entry.at)}
          </span>
        </li>
      ))}
    </ol>
  );
}

export default StatusHistory;
