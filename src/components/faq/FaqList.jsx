import { formatDayClock, formatLongDate } from "../../lib/formatTime.js";
import { CHECKBOX_CLASS } from "../../lib/formStyles.js";
import MoveButtons from "../MoveButtons.jsx";
import NewPill from "../NewPill.jsx";

// "Belum pernah diubah · dibuat 24 Okt 2026" or "2 kali diubah · terakhir Rab, 4 Nov, 14.00, Ja".
// revision_count counts the creation too, so edits are one less.
function historyLine(faq) {
  const edits = faq.revision_count - 1;
  if (edits <= 0) {
    return `Belum pernah diubah · dibuat ${formatLongDate(faq.created_at)}`;
  }
  const by = faq.updated_by?.name ?? "lewat database";
  return `${edits} kali diubah · terakhir ${formatDayClock(faq.updated_at)}, ${by}`;
}

function FaqRow({
  faq,
  number,
  serviceName,
  isNew,
  selected,
  movable,
  canMoveUp,
  canMoveDown,
  saving,
  onToggleActive,
  onMove,
  onEdit,
  onHistory,
}) {
  return (
    <li
      className={`flex flex-wrap items-center gap-x-3.5 gap-y-3 px-4 py-3.5 ${
        selected
          ? "bg-selected shadow-[inset_3px_0_0_var(--color-brand)]"
          : faq.is_active
            ? ""
            : "bg-row-muted"
      }`}
    >
      {movable && (
        <MoveButtons
          label={faq.question}
          canMoveUp={canMoveUp}
          canMoveDown={canMoveDown}
          disabled={saving}
          onMove={(direction) => onMove(faq.id, direction)}
        />
      )}
      <span
        className={`flex size-8 shrink-0 items-center justify-center rounded-lg text-sm font-bold ${
          number
            ? "bg-sunken text-heading ring-1 ring-line ring-inset"
            : "border border-dashed border-line-dashed text-faint"
        }`}
      >
        {number ?? "—"}
        <span className="sr-only">
          {number ? `, nomor ${number} di bot` : ", tidak tampil di bot"}
        </span>
      </span>

      {/* basis-40 on phones: the question stays beside its number, and the buttons go below */}
      <div className="min-w-0 flex-1 basis-40 sm:basis-60">
        <p
          className={`flex flex-wrap items-center gap-x-2 gap-y-1 font-semibold ${faq.is_active ? "text-heading" : "text-muted"}`}
        >
          {faq.question}
          {isNew && <NewPill />}
        </p>
        <p className="mt-0.5 text-sm text-muted">
          {!faq.is_active && "Nonaktif, tidak tampil di bot · "}
          {serviceName && `${serviceName} · `}
          {historyLine(faq)}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm font-semibold text-success-ink has-disabled:cursor-wait">
          <input
            type="checkbox"
            checked={faq.is_active}
            disabled={saving}
            onChange={() => onToggleActive(faq)}
            className={CHECKBOX_CLASS}
          />
          <span className={faq.is_active ? "" : "text-muted"}>Aktif</span>
        </label>
        <button
          type="button"
          onClick={() => onHistory(faq.id)}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-line-strong bg-white px-3.5 text-sm font-semibold text-navy hover:bg-sunken"
        >
          Riwayat
          <span className="text-xs text-muted">{faq.revision_count}</span>
        </button>
        <button
          type="button"
          onClick={() => onEdit(faq.id)}
          className="inline-flex min-h-11 items-center rounded-xl border border-line-strong bg-white px-3.5 text-sm font-semibold text-navy hover:bg-sunken"
        >
          Ubah
        </button>
      </div>
    </li>
  );
}

// Middle column of the FAQ page. rows: the FAQs of the chosen filter, in bot order.
// numbers: bot numbers (empty for "all" and FAQ umum). movable: only inside one list.
function FaqList({
  title,
  rows,
  numbers,
  serviceNames,
  newIds,
  selectedId,
  movable,
  saving,
  onToggleActive,
  onMove,
  onEdit,
  onHistory,
}) {
  const activeCount = rows.filter((faq) => faq.is_active).length;
  return (
    <section className="overflow-hidden rounded-2xl border border-line border-b-line-strong bg-card shadow-card">
      <header className="flex flex-wrap items-baseline justify-between gap-2 border-b border-divider px-4 py-3.5">
        <h3 className="text-base font-bold text-heading">{title}</h3>
        <span className="text-sm text-muted">
          {activeCount} aktif · {rows.length - activeCount} nonaktif
        </span>
      </header>
      {rows.length === 0 ? (
        <p className="p-4 text-sm text-muted">
          Belum ada FAQ di sini. Tambahkan lewat tombol Tambah FAQ.
        </p>
      ) : (
        <ul className="divide-y divide-divider">
          {rows.map((faq, index) => (
            <FaqRow
              key={faq.id}
              faq={faq}
              number={numbers.get(faq.id)}
              serviceName={
                serviceNames ? serviceNames.get(faq.service_id) : null
              }
              isNew={newIds.has(faq.id)}
              selected={selectedId === faq.id}
              movable={movable}
              canMoveUp={index > 0}
              canMoveDown={index < rows.length - 1}
              saving={saving}
              onToggleActive={onToggleActive}
              onMove={onMove}
              onEdit={onEdit}
              onHistory={onHistory}
            />
          ))}
        </ul>
      )}
    </section>
  );
}

export default FaqList;
