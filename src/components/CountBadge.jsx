// The red number of a menu row or a tab, like an unread count on WhatsApp. Nothing at 0, and
// nothing while the number is still unknown (null or undefined).
// Always the same circle: two digits fit, and from 100 up it says "99+" in smaller letters, so the
// badge never stretches into a pill. Screen readers hear the real number with its label.
function CountBadge({ count, label }) {
  if (!count) {
    return null;
  }
  const tooLong = count > 99;
  return (
    <span
      className={`inline-flex size-5.5 shrink-0 items-center justify-center rounded-full bg-dot-problem leading-none font-bold text-white ${
        tooLong ? "text-[9px]" : "text-[11px]"
      }`}
    >
      <span aria-hidden="true">{tooLong ? "99+" : count}</span>
      <span className="sr-only">
        , {count} {label}
      </span>
    </span>
  );
}

export default CountBadge;
