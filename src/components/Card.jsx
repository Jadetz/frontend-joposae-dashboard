// White card with an optional title, subtitle and something on the right of the title (a link,
// a tab switch). Shared by the Kesehatan and Ringkasan pages.
function Card({ title, subtitle, action, className = "", children }) {
  return (
    <section
      className={`rounded-2xl border border-line border-b-line-strong bg-card p-5 shadow-card ${className}`}
    >
      {(title || action) && (
        <header className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            {title && (
              <h3 className="text-base font-bold text-heading">{title}</h3>
            )}
            {subtitle && (
              <p className="mt-0.5 text-sm text-muted italic">{subtitle}</p>
            )}
          </div>
          {action}
        </header>
      )}
      {children}
    </section>
  );
}

export default Card;
