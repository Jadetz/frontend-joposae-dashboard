// Solid badge (MD/badge-status-solid.md): a box with white bold text, one size everywhere. Used
// for statuses and, by Ja's call on 2026-12-06, for the admin role and the "Hanya pantau" mode.
//
// tone: a key of TONES. The classes are written out in full here, never built from the tone
// name, because Tailwind only creates classes it finds written whole in the source. A tone the
// dashboard does not know (a newer API value) falls back to the soft neutral look, same shape.

const BASE =
  "inline-flex h-6.5 w-fit shrink-0 items-center gap-1 rounded-lg px-2.5 text-[12.5px] leading-none font-bold whitespace-nowrap";

const TONES = {
  success: "bg-badge-success text-white",
  info: "bg-badge-info text-white",
  bot: "bg-badge-bot text-white",
  progress: "bg-badge-progress text-white",
  warning: "bg-badge-warning text-white",
  stop: "bg-badge-stop text-white",
  danger: "bg-badge-danger text-white",
  // Admin roles. Owner is the brand orange of the primary button (Ja): white on it is about
  // 2:1, a conscious choice like the warning yellow. Engineer is a dark blue, unlike any status.
  owner: "bg-brand text-white",
  engineer: "bg-info-strong-ink text-white",
};

const UNKNOWN_TONE =
  "bg-neutral-soft text-neutral-ink ring-1 ring-neutral-line ring-inset";

function Badge({ tone, children }) {
  const toneClass = Object.hasOwn(TONES, tone) ? TONES[tone] : UNKNOWN_TONE;
  return <span className={`${BASE} ${toneClass}`}>{children}</span>;
}

export default Badge;
