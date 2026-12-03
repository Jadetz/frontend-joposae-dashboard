import { ICON_BUTTON_CLASS } from "../lib/formStyles.js";

// Up and down buttons that change a row's place in the bot menu. Used instead of drag and drop:
// they work with a keyboard and need no extra library. label names the row for screen readers.
function MoveButtons({ label, canMoveUp, canMoveDown, disabled, onMove }) {
  return (
    <span className="flex flex-col gap-1">
      <button
        type="button"
        aria-label={`Naikkan ${label}`}
        disabled={disabled || !canMoveUp}
        onClick={() => onMove(-1)}
        className={ICON_BUTTON_CLASS}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-4"
        >
          <path d="M6 15l6-6 6 6" />
        </svg>
      </button>
      <button
        type="button"
        aria-label={`Turunkan ${label}`}
        disabled={disabled || !canMoveDown}
        onClick={() => onMove(1)}
        className={ICON_BUTTON_CLASS}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-4"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>
    </span>
  );
}

export default MoveButtons;
