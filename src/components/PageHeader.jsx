import { CalendarIcon, ReloadIcon } from "./icons.jsx";
import Skeleton from "./Skeleton.jsx";

// "This is the date": a small card with a calendar, what the date means, and the date itself.
// value is null until the data arrives; the card keeps its place meanwhile. isRange: two dates, so
// the width is fixed and nothing beside the card moves when another period loads.
function DateCard({ label, value, isRange = false }) {
  return (
    <div className="flex min-h-12 items-center gap-2.5 rounded-xl border border-line-strong bg-white py-1.5 pr-4 pl-2">
      <span className="flex size-8.5 shrink-0 items-center justify-center rounded-lg bg-highlight-to text-highlight-ink">
        <CalendarIcon className="size-5" />
      </span>
      <div className={isRange ? "min-w-38" : ""}>
        <p className="text-xs leading-4 text-muted">{label}</p>
        {value === null ? (
          <Skeleton className="mt-1 h-3.5 w-28" />
        ) : (
          <p className="text-sm leading-5 font-semibold whitespace-nowrap text-heading">
            {value}
          </p>
        )}
      </div>
    </div>
  );
}

// Top of every signed-in page: a light, large title with one explaining line, and on the right the
// date card, the page's own controls (aside), and Muat ulang.
// date: { label, value, isRange }, only on pages whose data belongs to a date.
// onReload: left out on Percakapan, which updates itself. While any part of the page is loading
// the button says "Memuat…", its icon turns, and it is disabled. On phones it is only the icon, in
// the corner beside the title, so the header stays short.
function PageHeader({
  title,
  note,
  date,
  aside,
  busy,
  onReload,
  className = "",
}) {
  return (
    <header
      className={`relative flex flex-wrap items-center justify-between gap-x-6 gap-y-4 ${className}`}
    >
      <div className="min-w-0 flex-1 basis-72">
        <h2 className="pr-14 text-[2rem] leading-10 font-normal tracking-tight text-heading">
          {title}
        </h2>
        {note && <p className="mt-0.5 text-sm text-muted italic">{note}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-2.5 empty:hidden">
        {date && <DateCard {...date} />}
        {aside}
        {onReload && (
          <button
            type="button"
            onClick={onReload}
            disabled={busy}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line-strong bg-white px-4 text-sm max-sm:absolute max-sm:top-0 max-sm:right-0 max-sm:px-3 font-semibold text-navy hover:bg-sunken disabled:cursor-wait disabled:opacity-60 disabled:hover:bg-white"
          >
            <ReloadIcon
              className={`size-4.5 ${busy ? "animate-spin motion-reduce:animate-none" : ""}`}
            />
            <span className="max-sm:sr-only">
              {busy ? "Memuat…" : "Muat ulang"}
            </span>
          </button>
        )}
      </div>
    </header>
  );
}

export default PageHeader;
