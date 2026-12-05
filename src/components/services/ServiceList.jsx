import MoveButtons from "../MoveButtons.jsx";

// Warning line under a service name: amber text with a small ring icon (layanan.png).
function MissingNote({ children }) {
  return (
    <span className="mt-0.5 flex items-center gap-1.5 text-sm font-semibold text-warning-ink">
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        className="size-4 shrink-0"
      >
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7.5v5.5M12 16.5v.01" />
      </svg>
      {children}
    </span>
  );
}

// One service card. number: its place in the bot menu, or undefined when inactive.
function ServiceRow({
  service,
  number,
  selected,
  canMoveUp,
  canMoveDown,
  saving,
  onEdit,
  onToggleActive,
  onMove,
}) {
  const rowClass = selected
    ? "border-selected-line bg-selected"
    : service.is_active
      ? "border-line bg-card"
      : "border-line bg-row-muted";
  return (
    <li
      className={`flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl border border-b-line-strong p-4 shadow-card ${rowClass}`}
    >
      <MoveButtons
        label={service.name}
        canMoveUp={canMoveUp}
        canMoveDown={canMoveDown}
        disabled={saving}
        onMove={(direction) => onMove(service.id, direction)}
      />
      <span
        className={`flex size-8 shrink-0 items-center justify-center rounded-lg text-sm font-bold ring-1 ring-inset ${
          number
            ? "bg-sunken text-heading ring-line"
            : "border border-dashed border-line-dashed text-faint ring-transparent"
        }`}
      >
        {number ?? "—"}
        <span className="sr-only">
          {number ? `, nomor ${number} di menu bot` : ", tidak tampil di bot"}
        </span>
      </span>

      <div className="min-w-0 flex-1 basis-56">
        <p className="flex flex-wrap items-center gap-2">
          <span
            className={`font-bold ${service.is_active ? "text-heading" : "text-muted"}`}
          >
            {service.name}
          </span>
          <code className="rounded-md bg-sunken px-1.5 py-0.5 font-mono text-xs text-secondary ring-1 ring-line ring-inset">
            {service.service_key}
          </code>
        </p>
        {!service.is_active ? (
          <span className="text-sm text-muted">
            Nonaktif · tidak tampil di bot
          </span>
        ) : service.summary ? (
          <span className="line-clamp-1 text-sm text-secondary">
            {service.summary}
          </span>
        ) : (
          <MissingNote>Ringkasan belum diisi</MissingNote>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {service.faq_count === 0 ? (
          <span className="rounded-full bg-danger-soft px-2.5 py-1 text-xs font-semibold text-danger-ink ring-1 ring-danger-line ring-inset">
            Belum ada FAQ
          </span>
        ) : (
          <span className="text-sm text-muted">{service.faq_count} FAQ</span>
        )}
        <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm font-semibold text-success-ink has-disabled:cursor-wait">
          <input
            type="checkbox"
            checked={service.is_active}
            disabled={saving}
            onChange={() => onToggleActive(service)}
            className="size-4.5 accent-brand-edge"
          />
          <span className={service.is_active ? "" : "text-muted"}>Aktif</span>
        </label>
        <button
          type="button"
          onClick={() => onEdit(service.id)}
          aria-pressed={selected}
          className={`inline-flex min-h-11 items-center justify-center rounded-xl px-4 text-sm font-semibold text-navy ${
            selected
              ? "bg-brand"
              : "border border-line-strong bg-white hover:bg-sunken"
          }`}
        >
          {selected ? "Sedang diubah" : "Ubah"}
        </button>
      </div>
    </li>
  );
}

// The service cards in menu order. visible: the rows on screen (inactive ones may be hidden).
function ServiceList({
  visible,
  numbers,
  selectedId,
  saving,
  onEdit,
  onToggleActive,
  onMove,
}) {
  if (visible.length === 0) {
    return (
      <p className="rounded-2xl bg-sunken p-5 text-sm text-muted inset-shadow-sunken">
        Belum ada layanan. Tambahkan lewat tombol Tambah layanan.
      </p>
    );
  }
  return (
    <ul className="flex flex-col gap-3">
      {visible.map((service, index) => (
        <ServiceRow
          key={service.id}
          service={service}
          number={numbers.get(service.id)}
          selected={selectedId === service.id}
          canMoveUp={index > 0}
          canMoveDown={index < visible.length - 1}
          saving={saving}
          onEdit={onEdit}
          onToggleActive={onToggleActive}
          onMove={onMove}
        />
      ))}
    </ul>
  );
}

export default ServiceList;
