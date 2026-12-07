import { useEffect, useRef, useState } from "react";
import { fetchRevisions } from "../../api/content.js";
import { useSectionData } from "../../hooks/useSectionData.js";
import {
  FIELD_LABELS,
  TEXT_FIELDS,
  describeChange,
} from "../../lib/contentLabels.js";
import { formatDayClock } from "../../lib/formatTime.js";
import { wordDiff } from "../../lib/wordDiff.js";
import NewPill from "../NewPill.jsx";
import SectionBody from "../SectionBody.jsx";
import SkeletonLines from "../SkeletonLines.jsx";
import ChangeIcon from "./ChangeIcon.jsx";

// useSectionData calls fetcher(signal, param); the revisions endpoint takes the id first.
const loadRevisions = (signal, faqId) => fetchRevisions("faq", faqId, signal);

// Removed words struck through in red, added words in green: the only place red and green
// mean "before / after" (index.css, "FAQ history diff"). Plain React text, never HTML.
function DiffText({ pieces, tone }) {
  const changedClass =
    tone === "removed"
      ? "rounded-sm bg-danger-soft text-danger-ink line-through"
      : "rounded-sm bg-success-soft text-success-ink";
  return (
    <p className="whitespace-pre-wrap break-words text-sm text-body">
      {pieces.map((piece, index) =>
        piece.changed ? (
          // Index keys are fine: the list is rebuilt from scratch and never reordered
          <span key={index} className={changedClass}>
            {piece.text}
          </span>
        ) : (
          <span key={index}>{piece.text}</span>
        ),
      )}
    </p>
  );
}

// "old → new" for a field that is not free text (status, order, service).
function plainValue(field, value, serviceNames) {
  if (value === null || value === undefined || value === "") {
    return "kosong";
  }
  if (field === "service_id") {
    return serviceNames.get(Number(value)) ?? `layanan #${value}`;
  }
  if (field === "is_active") {
    return value === "true" || value === true ? "aktif" : "nonaktif";
  }
  return String(value);
}

function FieldChange({ change, serviceNames }) {
  const label = FIELD_LABELS[change.field] ?? change.field;
  if (!TEXT_FIELDS.includes(change.field)) {
    return (
      <p className="text-sm text-secondary">
        <span className="font-semibold capitalize">{label}</span>:{" "}
        {plainValue(change.field, change.old_value, serviceNames)} →{" "}
        {plainValue(change.field, change.new_value, serviceNames)}
      </p>
    );
  }
  const { before, after } = wordDiff(change.old_value, change.new_value);
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm font-semibold text-heading capitalize">{label}</p>
      <p className="text-xs font-bold tracking-widest text-muted uppercase">
        Sebelum
      </p>
      {change.old_value ? (
        <DiffText pieces={before} tone="removed" />
      ) : (
        <p className="text-sm text-faint">kosong</p>
      )}
      <hr className="border-divider" />
      <p className="text-xs font-bold tracking-widest text-muted uppercase">
        Sesudah
      </p>
      <DiffText pieces={after} tone="added" />
    </div>
  );
}

function RevisionEvent({ event, open, onToggle, serviceNames }) {
  const fields = event.changes.map((change) => change.field);
  const by = event.changed_by?.name ?? "lewat database";
  const canOpen = event.change_type !== "create" && event.changes.length > 0;
  return (
    <li className="relative flex gap-3 pb-4 last:pb-0">
      <ChangeIcon changeType={event.change_type} highlighted={open} />
      <div className="min-w-0 flex-1">
        <button
          type="button"
          disabled={!canOpen}
          aria-expanded={canOpen ? open : undefined}
          onClick={onToggle}
          className={`w-full rounded-xl border px-3 py-2 text-left ${
            open
              ? "border-selected-line bg-selected"
              : "border-transparent enabled:hover:bg-sunken"
          }`}
        >
          <span className="flex flex-wrap items-center gap-2 font-semibold text-heading">
            {describeChange(event.change_type, fields)}
            {event.is_new && <NewPill />}
          </span>
          <span className="block text-sm text-muted">
            {formatDayClock(event.changed_at)} · oleh{" "}
            <span className="font-semibold text-secondary">{by}</span>
          </span>
        </button>
        {open && canOpen && (
          <div className="mt-2 flex flex-col gap-4 rounded-xl bg-card p-3.5 ring-1 ring-line ring-inset">
            {event.changes.map((change) => (
              <FieldChange
                key={change.field}
                change={change}
                serviceNames={serviceNames}
              />
            ))}
            <p className="flex flex-wrap gap-3 text-xs text-muted">
              <span>
                <span className="rounded-sm bg-danger-soft px-1 text-danger-ink line-through">
                  abc
                </span>{" "}
                dihapus
              </span>
              <span>
                <span className="rounded-sm bg-success-soft px-1 text-success-ink">
                  abc
                </span>{" "}
                ditambah
              </span>
            </p>
          </div>
        )}
      </div>
    </li>
  );
}

// Riwayat FAQ (faq-riwayat.png, right panel). The newest event opens by default.
// number: the FAQ's place in the bot, or undefined when it is not shown.
function RevisionPanel({ faq, number, serviceNames, onClose }) {
  const revisions = useSectionData(loadRevisions, faq.id, 0);
  // null = the newest event; otherwise the changed_at of the event the admin opened
  const [openKey, setOpenKey] = useState(null);
  const panelRef = useRef(null);

  // Below 1536 px the panel sits under the list: bring it into view when it opens.
  useEffect(() => {
    panelRef.current.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, []);

  const serviceName = faq.service_id
    ? (serviceNames.get(faq.service_id) ?? "Layanan")
    : "FAQ umum";
  const place = number ? `nomor ${number} di bot` : "tidak tampil di bot";

  return (
    <section
      ref={panelRef}
      aria-labelledby="faq-history-title"
      className="flex animate-enter flex-col gap-4 rounded-2xl border border-line border-b-line-strong bg-card p-5 shadow-card xl:sticky xl:top-6"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-bold tracking-widest text-brand-ink uppercase">
            Riwayat FAQ
          </p>
          <h3
            id="faq-history-title"
            className="mt-1 text-lg font-bold text-heading"
          >
            {faq.question}
          </h3>
          <p className="mt-0.5 text-sm text-muted">
            {serviceName} · {place} · {faq.revision_count} catatan
          </p>
        </div>
        <button
          type="button"
          aria-label="Tutup riwayat"
          onClick={onClose}
          className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-line-strong bg-white hover:bg-sunken"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            className="size-5"
          >
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>

      <SectionBody
        section={revisions}
        title="Riwayat FAQ"
        skeleton={<SkeletonLines count={5} />}
      >
        {(events) => (
          <ol className="flex flex-col">
            {events.map((event, index) => {
              const key = `${event.changed_at}|${event.changed_by?.id ?? "db"}`;
              const open = openKey === null ? index === 0 : openKey === key;
              return (
                <RevisionEvent
                  key={key}
                  event={event}
                  open={open}
                  onToggle={() => setOpenKey(open ? "" : key)}
                  serviceNames={serviceNames}
                />
              );
            })}
          </ol>
        )}
      </SectionBody>

      <p className="flex gap-2 rounded-xl bg-sunken p-3.5 text-sm text-muted inset-shadow-sunken">
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className="mt-0.5 size-4 shrink-0"
        >
          <rect x="5" y="11" width="14" height="9" rx="2" />
          <path d="M8 11V8a4 4 0 0 1 8 0v3" />
        </svg>
        Catatan riwayat hanya bertambah. Tidak bisa diubah atau dihapus,
        termasuk oleh owner.
      </p>
    </section>
  );
}

export default RevisionPanel;
