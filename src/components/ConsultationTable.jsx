import {
  CANCEL_REASONS,
  CONSULTATION_STATUSES,
  NEXT_STATUSES,
  sourcePhrase,
} from "../lib/consultationStatus.js";
import {
  formatDayClock,
  formatShortDate,
  formatWaiting,
} from "../lib/formatTime.js";
import ConsultationBadge from "./consultations/ConsultationBadge.jsx";

const ACTION_BUTTON_CLASS =
  "inline-flex min-h-10 items-center justify-center rounded-xl px-4 text-sm font-semibold whitespace-nowrap text-navy";

// The small line under the badge: how long it has waited, why it was cancelled, or who set the
// status and when. The badge of a late one no longer says Link terkirim, so the line does.
const statusNote = (consultation) => {
  if (consultation.cancel_reason) {
    return (
      CANCEL_REASONS[consultation.cancel_reason] ?? consultation.cancel_reason
    );
  }
  if (consultation.waiting_minutes !== null) {
    const waiting = `${formatWaiting(consultation.waiting_minutes)} tanpa kabar`;
    return consultation.attention === null
      ? waiting
      : `${CONSULTATION_STATUSES.link_generated.label} · ${waiting}`;
  }
  // An admin's own consultation starts as Sedang ditangani without a status change
  if (!consultation.status_updated_at) {
    return consultation.created_by
      ? `oleh ${consultation.created_by.name} · ${formatShortDate(consultation.created_at)}`
      : null;
  }
  const name = consultation.status_updated_by?.name ?? "sistem";
  return `oleh ${name} · ${formatShortDate(consultation.status_updated_at)}`;
};

function StatusCell({ consultation }) {
  const note = statusNote(consultation);
  return (
    <>
      <ConsultationBadge consultation={consultation} />
      {note && <p className="mt-1 text-xs text-balance text-muted">{note}</p>}
      {consultation.asked_again_at && (
        <p className="mt-0.5 text-xs font-semibold text-balance text-warning-ink">
          Pelanggan menanyakan lagi{" "}
          {formatDayClock(consultation.asked_again_at)}
        </p>
      )}
    </>
  );
}

function ConsultationRow({ consultation, selected, onSelect }) {
  const name = consultation.display_name ?? "Tanpa nama";
  const isOpen =
    (NEXT_STATUSES[consultation.consultation_status] ?? []).length > 0;
  const action = isOpen ? "Tandai hasil" : "Lihat detail";

  return (
    // The button has no onClick of its own: its click, by mouse or keyboard, bubbles up to the row.
    <tr
      onClick={() => onSelect(consultation.consultation_id)}
      className={`cursor-pointer ${selected ? "bg-selected" : "hover:bg-row-muted"}`}
    >
      <td className="px-4 py-3.5 @2xl:px-5">
        {/* One width for every row: the text starts on one line, and the block stays under its
            centered column name */}
        <div className="mx-auto max-w-64 text-left">
          {/* A WhatsApp name can be one long word; it must not push the button out of the table */}
          <p className="font-semibold wrap-anywhere text-heading">{name}</p>
          <p className="text-muted">
            #{consultation.consultation_id} ·{" "}
            {consultation.service_name ?? "Umum"}
            <span className="hidden @4xl:inline">
              {" "}
              · {sourcePhrase(consultation.source)}
            </span>
          </p>
          <p className="text-muted @4xl:hidden">
            Kode{" "}
            <span className="font-semibold tracking-wider text-heading">
              {consultation.ref_code}
            </span>{" "}
            · {sourcePhrase(consultation.source)}
          </p>
          <div className="mt-2 @2xl:hidden">
            <StatusCell consultation={consultation} />
            <p className="mt-1 text-xs text-muted">
              Dibuat {formatDayClock(consultation.created_at)}
            </p>
          </div>
        </div>
      </td>
      <td className="hidden px-5 py-3.5 font-semibold tracking-wider text-heading @4xl:table-cell">
        {consultation.ref_code}
      </td>
      <td className="hidden px-5 py-3.5 @2xl:table-cell">
        <StatusCell consultation={consultation} />
      </td>
      <td className="hidden px-5 py-3.5 whitespace-nowrap text-muted @2xl:table-cell">
        {formatDayClock(consultation.created_at)}
      </td>
      <td className="py-3.5 pr-4 @2xl:px-5">
        <button
          type="button"
          aria-label={`${action}, ${name} #${consultation.consultation_id}`}
          aria-pressed={selected}
          className={`${ACTION_BUTTON_CLASS} ${
            isOpen
              ? "bg-brand hover:bg-brand-hover"
              : "border border-line-strong bg-white hover:bg-sunken"
          }`}
        >
          {action}
        </button>
      </td>
    </tr>
  );
}

// selectedId: the row whose detail is open. onSelect(id) opens it.
// The columns follow the width of the table itself (@container), not of the screen: with the
// detail panel beside it, a laptop leaves the table as little room as a tablet. Below 42rem the
// status and date move under the name, so the action button is never scrolled out of view. The
// code only gets a column of its own from 56rem.
function ConsultationTable({ consultations, selectedId, onSelect }) {
  return (
    <div className="@container overflow-hidden rounded-2xl border border-line border-b-line-strong bg-card shadow-card">
      <table className="w-full text-center text-sm">
        <thead className="border-b border-divider text-xs font-bold tracking-widest text-muted uppercase">
          <tr>
            <th className="px-4 py-3 @2xl:px-5">Pelanggan</th>
            <th className="hidden px-5 py-3 @4xl:table-cell">Kode</th>
            <th className="hidden px-5 py-3 @2xl:table-cell">Status</th>
            <th className="hidden px-5 py-3 @2xl:table-cell">Dibuat</th>
            <th className="py-3 pr-4 @2xl:px-5">Aksi</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-divider-soft">
          {consultations.map((consultation) => (
            <ConsultationRow
              key={consultation.consultation_id}
              consultation={consultation}
              selected={selectedId === consultation.consultation_id}
              onSelect={onSelect}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default ConsultationTable;
