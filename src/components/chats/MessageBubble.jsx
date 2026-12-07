import { isUnsupported, mediaNote, UNSUPPORTED } from "../../lib/chatLabels.js";
import { formatClock } from "../../lib/formatTime.js";
import DeleteMediaButton from "./DeleteMediaButton.jsx";
import FormattedText from "./FormattedText.jsx";
import MediaView from "./MediaView.jsx";

// One message. Customer on the left in white, bot on the right in amber (percakapan-live.png).
// A stored file is drawn by MediaView with "Hapus file" under it; any other media status is a
// bracketed note ("[Foto dihapus · ...]"). replyFailed: the bot's answer to this customer
// message never reached WhatsApp. onMessageChange(message): a newer copy after a delete.
function MessageBubble({ message, replyFailed, onMessageChange }) {
  const inbound = message.direction === "inbound";
  const stored = message.media?.status === "stored" && message.media.url;
  let note = null;
  if (message.media && !stored) {
    note = mediaNote(message);
  } else if (isUnsupported(message)) {
    note = `[${UNSUPPORTED}]`;
  }

  return (
    <div className={`flex ${inbound ? "justify-start" : "justify-end"}`}>
      <div
        className={`flex max-w-[85%] flex-col gap-1 sm:max-w-[72%] ${
          inbound ? "items-start" : "items-end"
        }`}
      >
        {/* wrap-anywhere, not break-words: a wa.me link is one long word, and only this one also lets
            the bubble itself become narrower than that word */}
        <div
          className={`rounded-2xl border px-3.5 py-2 text-sm/relaxed wrap-anywhere whitespace-pre-wrap text-body ${
            inbound
              ? "rounded-tl-sm border-line border-b-line-strong bg-card"
              : "rounded-tr-sm border-warning-line border-b-bubble-bot-edge bg-warning-soft"
          }`}
        >
          {stored && <MediaView message={message} />}
          {note && (
            <span className="block font-semibold text-secondary">{note}</span>
          )}
          {message.body && (
            <span className={stored ? "mt-1.5 block" : ""}>
              <FormattedText text={message.body} />
            </span>
          )}
        </div>
        {stored && inbound && (
          <DeleteMediaButton
            messageId={message.id}
            onDeleted={onMessageChange}
          />
        )}
        <span
          className={`flex flex-wrap items-center gap-1.5 px-1 text-xs text-muted tabular-nums ${
            inbound ? "" : "justify-end"
          }`}
        >
          {inbound ? "" : "Bot · "}
          {formatClock(message.created_at)}
          {message.reply_kind === "consult_link" && (
            <span className="rounded-full bg-info-soft px-2 py-px font-bold text-info-ink ring-1 ring-info-line ring-inset">
              Link konsultasi terkirim
            </span>
          )}
          {message.send_status === "failed" && (
            <span className="font-bold text-danger-ink">Gagal terkirim</span>
          )}
        </span>
        {replyFailed && (
          <span className="px-1 text-xs font-bold text-danger-ink">
            Balasan bot gagal terkirim
          </span>
        )}
      </div>
    </div>
  );
}

export default MessageBubble;
