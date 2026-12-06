import { useLoadingIndicator } from "../../hooks/useLoadingIndicator.js";
import { buildTimeline } from "../../lib/chatTimeline.js";
import { SESSION_CHIPS } from "../../lib/chatLabels.js";
import { formatClock } from "../../lib/formatTime.js";
import SectionError from "../SectionError.jsx";
import SkeletonLines from "../SkeletonLines.jsx";
import ContactAvatar from "./ContactAvatar.jsx";
import LiveIndicator from "./LiveIndicator.jsx";
import MessageBubble from "./MessageBubble.jsx";
import TimelineLine from "./TimelineLine.jsx";

// How close to the top (px) the admin scrolls before the older page loads by itself
const LOAD_OLDER_MARGIN_PX = 120;

// Middle column: who, the chat, and the "monitor only" footer. No input box: the PRD says the
// dashboard only watches, every reply comes from the bot.
// contact: { name, masked_number, id_kind } from the card or the detail. thread: useChatThread.
function ChatThread({
  contact,
  sessionStatus,
  thread,
  connection,
  onBack,
  onOpenDetail,
}) {
  const showSkeleton = useLoadingIndicator(thread.view === "loading");
  const view = showSkeleton ? "loading" : thread.view;
  const rows =
    view === "ready"
      ? buildTimeline(
          thread.messages,
          thread.detail?.sessions ?? null,
          thread.hasMoreBefore,
        )
      : [];
  const chip = SESSION_CHIPS[sessionStatus];

  // The scroll box is column-reverse: scrollTop is 0 at the newest message and goes negative
  // upward, so new messages stay in view and an older page never pushes the view around.
  function handleScroll(event) {
    const box = event.currentTarget;
    const fromTop = box.scrollHeight - box.clientHeight + box.scrollTop;
    if (fromTop < LOAD_OLDER_MARGIN_PX) {
      thread.loadOlder();
    }
  }

  return (
    <section
      aria-label="Isi chat"
      className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-line border-b-line-strong bg-card shadow-card"
    >
      <div className="flex flex-wrap items-center gap-3 border-b border-divider px-4 py-3.5">
        {/* Phone chat screen (percakapan-live-hp.png): back to the list, and the live mark that
            the hidden page header shows on wider screens */}
        <div className="flex basis-full items-center justify-between gap-3 lg:hidden">
          <button
            type="button"
            onClick={onBack}
            className="-ml-1 inline-flex min-h-10 items-center gap-1 rounded-lg px-1.5 text-sm font-bold text-navy hover:bg-sunken"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-4"
            >
              <path d="M15 6l-6 6 6 6" />
            </svg>
            Percakapan
          </button>
          <LiveIndicator
            status={connection.status}
            downSince={connection.downSince}
            activeCount={null}
            compact
          />
        </div>
        <div className="flex min-w-0 grow basis-40 items-center gap-3">
          <ContactAvatar name={contact.name} active />
          <div className="flex min-w-0 flex-col">
            <h3 className="truncate text-base font-extrabold text-heading">
              {contact.name ?? "Tanpa nama"}
            </h3>
            <span className="truncate text-xs text-muted">
              {contact.masked_number}
            </span>
          </div>
        </div>
        {chip && (
          <span
            className={`rounded-full px-2.5 py-1 text-xs font-bold whitespace-nowrap ring-1 ring-inset ${chip.tone}`}
          >
            {chip.label}
          </span>
        )}
        <span className="rounded-full bg-neutral-soft px-2.5 py-1 text-xs font-bold whitespace-nowrap text-neutral-ink ring-1 ring-neutral-line ring-inset">
          Hanya pantau
        </span>
        <button
          type="button"
          onClick={onOpenDetail}
          className="inline-flex min-h-9 items-center rounded-lg border border-line-strong bg-white px-3 text-xs font-semibold text-navy hover:bg-sunken xl:hidden"
        >
          Detail sesi
        </button>
      </div>

      {connection.status === "reconnecting" && (
        <p
          role="status"
          className="border-b border-warning-line bg-warning-banner px-4 py-3 text-sm text-warning-body"
        >
          <strong>
            Koneksi live putus
            {connection.downSince &&
              ` sejak ${formatClock(connection.downSince)}`}
            .
          </strong>{" "}
          Lagi nyambung ulang. Pesan yang masuk selama putus dimuat ulang begitu
          tersambung.
        </p>
      )}

      <div
        onScroll={handleScroll}
        className="flex h-[calc(100dvh-15rem)] min-h-80 flex-col-reverse overflow-y-auto bg-sunken lg:h-[calc(100dvh-17rem)]"
      >
        <div className="flex flex-col gap-2.5 px-4 py-4 sm:px-5">
          {thread.hasMoreBefore && (
            <button
              type="button"
              onClick={thread.loadOlder}
              disabled={thread.loadingOlder}
              className="mx-auto inline-flex min-h-9 items-center rounded-lg border border-line-strong bg-white px-3 text-xs font-semibold text-navy hover:bg-field disabled:cursor-wait disabled:opacity-60"
            >
              {thread.loadingOlder ? "Memuat…" : "Muat pesan sebelumnya"}
            </button>
          )}
          {showSkeleton && (
            <div role="status">
              <span className="sr-only">Memuat isi chat…</span>
              <SkeletonLines count={6} lineClassName="h-10" />
            </div>
          )}
          {view === "failed" && (
            <SectionError
              title="Isi chat"
              error={thread.error}
              onRetry={thread.retry}
            />
          )}
          {view === "ready" && rows.length === 0 && (
            <p className="rounded-lg bg-card p-4 text-sm text-muted">
              Belum ada pesan tersimpan. Pesan dari sebelum live chat aktif
              tidak ikut tampil.
            </p>
          )}
          {rows.map((row) =>
            row.kind === "message" ? (
              <MessageBubble
                key={row.key}
                message={row.message}
                replyFailed={row.replyFailed}
              />
            ) : (
              <TimelineLine key={row.key} row={row} />
            ),
          )}
        </div>
      </div>

      <p className="flex items-start gap-2.5 border-t border-divider px-4 py-3 text-sm text-secondary">
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          className="mt-0.5 size-4 shrink-0"
        >
          <rect x="5" y="11" width="14" height="10" rx="2" />
          <path d="M8 11V8a4 4 0 0 1 8 0v3" />
        </svg>
        <span>
          <strong className="text-heading">Mode pantau.</strong> Semua balasan
          dikirim bot. Pesan baru muncul sendiri tanpa refresh.
        </span>
      </p>
    </section>
  );
}

export default ChatThread;
