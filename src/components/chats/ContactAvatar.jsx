// Round initial of a contact. "?" when WhatsApp gave no name. dot: the green "session active" mark.
function ContactAvatar({ name, active = false, dot = false }) {
  const initial = name ? name.trim().charAt(0).toUpperCase() : "?";
  const tone = active
    ? "bg-avatar-owner text-brand-ink"
    : "bg-info-soft text-info-ink";
  return (
    <span
      aria-hidden="true"
      className={`relative flex size-10 shrink-0 items-center justify-center rounded-full text-base font-extrabold ring-1 ring-navy/8 ring-inset ${tone}`}
    >
      {initial}
      {dot && (
        <span className="absolute -right-px -bottom-px size-3 rounded-full bg-dot-live ring-2 ring-white" />
      )}
    </span>
  );
}

export default ContactAvatar;
