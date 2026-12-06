// Top of the Kesehatan and Ringkasan pages: the amber eyebrow line, the title,
// a line under it with the reload button, and room on the right (the period picker).
// The reload button says "Memuat…" and is disabled while any part of the page is loading.
function PageHeader({ eyebrow, title, note, busy, onReload, aside }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <p className="min-h-4 text-xs font-bold tracking-widest text-brand-ink uppercase">
          {eyebrow}
        </p>
        <h2 className="mt-1 text-3xl font-extrabold tracking-tight text-heading">
          {title}
        </h2>
        <div className="mt-2 flex flex-wrap items-center gap-2.5 text-sm text-muted">
          {note && <span className="italic">{note}</span>}
          <button
            type="button"
            onClick={onReload}
            disabled={busy}
            className="inline-flex min-h-8 items-center rounded-lg border border-line-strong bg-white px-3 text-xs font-semibold text-navy hover:bg-sunken disabled:cursor-wait disabled:opacity-60 disabled:hover:bg-white"
          >
            {busy ? "Memuat…" : "Muat ulang"}
          </button>
        </div>
      </div>
      {aside}
    </header>
  );
}

export default PageHeader;
