// Grey icon for the kind of change (index.css: "ikon abu-abu untuk jenis perubahan").
// Pencil for an edit, plus for a new row, crossed circle for deactivate, tick for activate,
// arrows for a new order.
const PATHS = {
  edit: "M4 20h4L18.5 9.5a2.1 2.1 0 0 0-3-3L5 17v3zM14 8l3 3",
  create: "M12 5v14M5 12h14",
  deactivate: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM5.6 5.6l12.8 12.8",
  activate: "M5 12.5l4.5 4.5L19 7.5",
  reorder: "M8 4v16M4 8l4-4 4 4M16 20V4M12 16l4 4 4-4",
};

function ChangeIcon({ changeType, highlighted = false }) {
  return (
    <span
      aria-hidden="true"
      className={`flex size-9 shrink-0 items-center justify-center rounded-full border bg-white ${
        highlighted
          ? "border-brand-edge text-brand-ink"
          : "border-line-strong text-muted"
      }`}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-4"
      >
        <path d={PATHS[changeType] ?? PATHS.edit} />
      </svg>
    </span>
  );
}

export default ChangeIcon;
