import { isUnsupported, mediaNote, UNSUPPORTED } from "../../lib/chatLabels.js";
import { formatClock } from "../../lib/formatTime.js";
import FormattedText from "./FormattedText.jsx";

// One message. Customer on the left in white, bot on the right in amber (percakapan-live.png).
// Media is a bracketed note for now; task 49 draws the photo, video, audio or download link.
// replyFailed: the bot's answer to this customer message never reached WhatsApp.
function MessageBubble({ message, replyFailed }) {
  const inbound = message.direction === "inbound";
  let note = null;
  if (message.media) {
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
        <div
          className={`rounded-2xl border px-3.5 py-2 text-sm/relaxed break-words whitespace-pre-wrap text-body ${
            inbound
              ? "rounded-tl-sm border-line border-b-line-strong bg-card"
              : "rounded-tr-sm border-warning-line border-b-bubble-bot-edge bg-warning-soft"
          }`}
        >
          {note && (
            <span className="block font-semibold text-secondary">{note}</span>
          )}
          {message.body && <FormattedText text={message.body} />}
        </div>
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
