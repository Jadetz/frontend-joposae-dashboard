import { describeChange } from "../../lib/contentLabels.js";
import { formatDayClock } from "../../lib/formatTime.js";
import NewPill from "../NewPill.jsx";
import ChangeIcon from "./ChangeIcon.jsx";

// "Perubahan 7 hari terakhir" (faq-riwayat.png, top card). One row per change event;
// clicking a row opens that FAQ's history. selectedId: the FAQ whose history is open.
function ChangesFeed({ changes, selectedId, onOpen }) {
  if (changes.length === 0) {
    return (
      <p className="text-sm text-muted">
        Belum ada perubahan dalam 7 hari terakhir.
      </p>
    );
  }
  return (
    <ul className="flex flex-col gap-1">
      {changes.map((change) => (
        <li
          key={`${change.entity_id}|${change.changed_at}|${change.changed_by?.id ?? "db"}`}
        >
          <button
            type="button"
            onClick={() => onOpen(change.entity_id)}
            className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left ${
              selectedId === change.entity_id
                ? "border-selected-line bg-selected"
                : "border-transparent hover:bg-sunken"
            }`}
          >
            <ChangeIcon changeType={change.change_type} />
            <span className="min-w-0 flex-1">
              <span className="line-clamp-2 font-semibold text-heading sm:line-clamp-1">
                {change.title}
              </span>
              <span className="block truncate text-sm text-muted">
                {describeChange(change.change_type, change.fields)} ·{" "}
                {change.service_name ?? "FAQ umum"}
              </span>
              {/* On phones who and when go under the title, so the title keeps the width */}
              <span className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted sm:hidden">
                {change.is_new && <NewPill />}
                <span className="font-semibold text-heading">
                  {change.changed_by?.name ?? "Lewat database"}
                </span>
                {formatDayClock(change.changed_at)}
              </span>
            </span>
            <span className="hidden shrink-0 flex-col items-end gap-0.5 text-sm sm:flex">
              <span className="flex items-center gap-2 font-semibold text-heading">
                {change.is_new && <NewPill />}
                {change.changed_by?.name ?? "Lewat database"}
              </span>
              <span className="text-muted">
                {formatDayClock(change.changed_at)}
              </span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

export default ChangesFeed;
