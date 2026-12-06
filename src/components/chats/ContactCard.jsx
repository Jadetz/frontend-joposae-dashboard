import { previewOf, sessionLine } from "../../lib/chatLabels.js";
import { formatChatListTime } from "../../lib/formatTime.js";
import ContactAvatar from "./ContactAvatar.jsx";

// One customer in the contact column. Everything shown here was typed by the customer or comes
// from WhatsApp, and React prints it as text. now: when the list was loaded, for the time label.
function ContactCard({ card, selected, onSelect, now }) {
  const lastTime =
    card.last_customer_message?.created_at ??
    card.last_session.last_activity_at;
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={() => onSelect(card)}
      className={`flex w-full items-start gap-3 rounded-xl p-3 text-left ${
        selected
          ? "bg-selected ring-1 ring-selected-line ring-inset"
          : "hover:bg-field"
      }`}
    >
      <ContactAvatar name={card.name} active={selected} dot={card.is_active} />
      <span className="flex min-w-0 grow flex-col gap-0.5">
        <span className="flex items-baseline justify-between gap-2">
          <span className="truncate font-bold text-heading">
            {card.name ?? "Tanpa nama"}
          </span>
          <span className="shrink-0 text-xs text-muted tabular-nums">
            {formatChatListTime(lastTime, now)}
          </span>
        </span>
        <span className="text-xs text-secondary">
          <span className="font-semibold text-heading">
            #{card.last_session.id}
          </span>{" "}
          {sessionLine(card.last_session)}
          {card.id_kind === "lid" && " · LID"}
        </span>
        <span className="truncate text-sm text-muted">
          {previewOf(card.last_customer_message)}
        </span>
      </span>
    </button>
  );
}

export default ContactCard;
