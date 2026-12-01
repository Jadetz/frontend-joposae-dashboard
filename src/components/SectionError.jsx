// One part of a page failed to load; the rest of the page keeps working (error-bagian.png).
// The code is the E-xxxx reference when the API sent one (api.500), otherwise the error code.
// compact: a small version for the narrow status cards.
function SectionError({ title, error, onRetry, compact = false }) {
  const code = error.refCode ?? error.code;

  if (compact) {
    return (
      <div role="alert" className="flex flex-col items-start gap-1.5 text-sm">
        <p className="font-semibold text-danger-title">Gagal dimuat</p>
        {code && (
          <code className="rounded-md bg-danger-soft px-1.5 py-0.5 font-mono text-xs text-danger-ink ring-1 ring-danger-line ring-inset">
            {code}
          </code>
        )}
        <button
          type="button"
          onClick={onRetry}
          className="text-sm font-semibold text-link underline underline-offset-2 hover:text-navy"
        >
          Muat ulang
        </button>
      </div>
    );
  }

  return (
    <div
      role="alert"
      className="flex flex-col items-center gap-3 px-4 py-8 text-center"
    >
      <p className="text-lg font-bold text-heading">{title} gagal dimuat</p>
      <p className="max-w-md text-sm text-muted">
        {error.message} Bagian lain dashboard tetap bisa dipakai.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        {code && (
          <code className="rounded-lg bg-danger-soft px-2.5 py-1.5 font-mono text-xs font-semibold text-danger-ink ring-1 ring-danger-line ring-inset">
            Kode: {code}
          </code>
        )}
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex min-h-10 items-center justify-center rounded-xl border border-line-strong bg-white px-4 text-sm font-semibold text-navy hover:bg-sunken"
        >
          Muat ulang
        </button>
      </div>
    </div>
  );
}

export default SectionError;
