import { useEffect, useRef, useState } from "react";
import { fetchErrorDetail, resolveErrorCode } from "../../api/health.js";
import { useSectionData } from "../../hooks/useSectionData.js";
import { formatClock, formatDayClock } from "../../lib/formatTime.js";
import {
  ERROR_LEVELS,
  ERROR_SOURCES,
  ERROR_TITLES,
} from "../../lib/healthLabels.js";
import SectionBody from "../SectionBody.jsx";
import SkeletonLines from "../SkeletonLines.jsx";

// useSectionData calls fetcher(signal, param); the detail endpoint takes the code first.
const loadDetail = (signal, code) => fetchErrorDetail(code, signal);

// "Rab, 4 Nov, 09.30" for one event, "Rab, 4 Nov, 09.30 – 09.38" when merged events span minutes
const eventTime = (event) => {
  const first = formatDayClock(event.first_seen_at);
  if (event.first_seen_at === event.last_seen_at) {
    return first;
  }
  return `${first} – ${formatClock(event.last_seen_at)}`;
};

function EventRow({ event, copied, onCopy }) {
  return (
    <li className="flex flex-col gap-2 rounded-xl bg-sunken p-3.5 text-sm ring-1 ring-line ring-inset">
      {event.ref_code && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-card px-3 py-2 ring-1 ring-line ring-inset">
          <span>
            <span className="block text-xs font-bold tracking-widest text-muted uppercase">
              Kode error
            </span>
            <span className="font-mono text-lg font-bold text-heading">
              {event.ref_code}
            </span>
          </span>
          <button
            type="button"
            onClick={() => onCopy(event)}
            className="inline-flex min-h-9 items-center rounded-lg border border-line-strong bg-white px-3 text-sm font-semibold text-navy hover:bg-sunken"
          >
            {copied ? "Tersalin" : "Salin kode"}
          </button>
        </div>
      )}
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
        <dt className="text-muted">Waktu</dt>
        <dd className="text-right font-semibold text-heading">
          {eventTime(event)} · {event.count}×
        </dd>
        <dt className="text-muted">Sumber</dt>
        <dd className="text-right">
          {ERROR_SOURCES[event.source] ?? event.source}
        </dd>
        {event.conversation_id !== null && (
          <>
            <dt className="text-muted">Percakapan</dt>
            {/* Plain text until live chat exists in stage 5 */}
            <dd className="text-right font-semibold text-heading">
              #{event.conversation_id}
            </dd>
          </>
        )}
        {event.endpoint && (
          <>
            <dt className="text-muted">Endpoint</dt>
            <dd className="text-right font-mono text-xs break-all">
              {event.endpoint}
            </dd>
          </>
        )}
        <dt className="text-muted">Status</dt>
        <dd className="text-right">
          {event.resolved_at
            ? `Sudah dicek ${formatDayClock(event.resolved_at)}`
            : "Belum dicek"}
        </dd>
      </dl>
      {/* The API stores the code's text plus err.message only, never a customer message or number */}
      {event.message && (
        <p className="font-mono text-xs whitespace-pre-wrap break-words text-secondary">
          {event.message}
        </p>
      )}
    </li>
  );
}

// Detail panel of one error code (kesehatan-error.png), opened from the error list.
// A native <dialog> with showModal(): dark layer, Esc closes, focus stays inside, focus returns after.
// onResolved lets the list reload, so its "belum dicek" counts and the banner update.
function ErrorDetailDialog({ code, onClose, onResolved }) {
  const dialogRef = useRef(null);
  const [reloadCount, setReloadCount] = useState(0);
  const detail = useSectionData(loadDetail, code, reloadCount);
  const [resolve, setResolve] = useState({ state: "idle" });
  const [copiedId, setCopiedId] = useState(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    document.documentElement.style.overflow = "hidden";
    return () => {
      dialog.close();
      document.documentElement.style.overflow = "";
    };
  }, []);

  // StrictMode runs the effect twice in development: its first cleanup calls close(), and that
  // close event arrives after showModal() ran again. A dialog that is open again is not closing.
  function handleClose() {
    if (!dialogRef.current.open) {
      onClose();
    }
  }

  function handleClick(event) {
    if (event.target === event.currentTarget) {
      onClose();
    }
  }

  function handleCopy(errorEvent) {
    navigator.clipboard
      .writeText(errorEvent.ref_code)
      .then(() => setCopiedId(errorEvent.id))
      .catch(() => setCopiedId(null));
  }

  function handleResolve() {
    setResolve({ state: "saving" });
    resolveErrorCode(code)
      .then((data) => {
        setResolve({
          state: "done",
          message: `${data.resolved} kejadian ditandai sudah dicek.`,
        });
        setReloadCount((count) => count + 1);
        onResolved();
      })
      .catch((error) => setResolve({ state: "failed", error }));
  }

  const events = detail.data?.events ?? [];
  const unresolved = events.filter(
    (event) => event.resolved_at === null,
  ).length;
  const level = ERROR_LEVELS[detail.data?.level];
  const sources = [
    ...new Set(
      events.map((event) => ERROR_SOURCES[event.source] ?? event.source),
    ),
  ];

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="error-detail-title"
      onClose={handleClose}
      onClick={handleClick}
      className="m-0 ms-auto h-dvh max-h-none w-full max-w-lg bg-card p-0 text-body shadow-xl shadow-navy/16 backdrop:bg-navy/45 sm:rounded-l-2xl"
    >
      <div className="flex h-full flex-col gap-4 overflow-y-auto p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            {level && (
              <span
                className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${level.chipClass}`}
              >
                {level.label}
              </span>
            )}
            <h3
              id="error-detail-title"
              className="mt-2 text-xl font-extrabold text-heading"
            >
              {ERROR_TITLES[code] ?? code}
            </h3>
            <p className="mt-0.5 text-sm text-muted">
              {sources.length > 0 && `${sources.join(", ")} · `}
              <code className="font-mono">{code}</code>
            </p>
          </div>
          <button
            type="button"
            aria-label="Tutup detail"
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
          section={detail}
          title="Detail error"
          skeleton={<SkeletonLines count={6} />}
        >
          {(data) => (
            <div className="flex flex-col gap-4">
              <p className="rounded-xl bg-sunken p-3.5 text-sm leading-relaxed text-secondary ring-1 ring-line ring-inset">
                {data.note ?? "Belum ada catatan untuk kode ini."}
              </p>
              {data.events.length === 0 ? (
                <p className="text-sm text-muted">
                  Tidak ada kejadian dalam 24 jam terakhir.
                </p>
              ) : (
                <ul className="flex flex-col gap-2.5">
                  {data.events.map((event) => (
                    <EventRow
                      key={event.id}
                      event={event}
                      copied={copiedId === event.id}
                      onCopy={handleCopy}
                    />
                  ))}
                </ul>
              )}
            </div>
          )}
        </SectionBody>

        <div className="mt-auto flex flex-col gap-2 pt-2">
          {resolve.state === "done" && (
            <p role="status" className="text-sm font-semibold text-success-ink">
              {resolve.message}
            </p>
          )}
          {resolve.state === "failed" && (
            <p role="alert" className="text-sm text-danger-body">
              Gagal menandai: {resolve.error.message}
              {resolve.error.refCode && ` Kode ${resolve.error.refCode}.`}
            </p>
          )}
          <button
            type="button"
            onClick={handleResolve}
            disabled={resolve.state === "saving" || unresolved === 0}
            className="inline-flex min-h-12 items-center justify-center rounded-xl bg-brand px-5 text-sm font-semibold text-navy hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-55 disabled:hover:bg-brand"
          >
            {resolve.state === "saving"
              ? "Menandai…"
              : unresolved === 0
                ? "Semua sudah dicek"
                : `Tandai sudah dicek (${unresolved})`}
          </button>
          <p className="text-xs text-muted">
            Isi pesan dan nomor HP pelanggan tidak pernah ikut dicatat. Yang
            tersimpan hanya ID.
          </p>
        </div>
      </div>
    </dialog>
  );
}

export default ErrorDetailDialog;
