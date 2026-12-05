// Left column of the FAQ page: pick a service, all services, or FAQ umum.
// Counts are active FAQs, the ones the bot shows. filter: "all", "general", or a service id.
function FilterButton({ selected, onClick, children }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`flex min-h-11 w-full items-center justify-between gap-3 rounded-xl border px-3 py-2 text-left text-sm ${
        selected
          ? "border-selected-line bg-selected font-bold text-heading"
          : "border-transparent font-medium text-secondary"
      }`}
    >
      {children}
    </button>
  );
}

function FaqServiceFilter({ services, faqs, filter, onChange }) {
  const activeCount = (serviceId) =>
    faqs.filter((faq) => faq.service_id === serviceId && faq.is_active).length;
  const totalActive = faqs.filter(
    (faq) => faq.service_id !== null && faq.is_active,
  ).length;
  const generalCount = faqs.filter((faq) => faq.service_id === null).length;

  return (
    <nav
      aria-label="Saring layanan"
      className="flex flex-col gap-1 rounded-2xl border border-line border-b-line-strong bg-card p-2.5 shadow-card"
    >
      <FilterButton selected={filter === "all"} onClick={() => onChange("all")}>
        Semua layanan
        <span className="text-muted">{totalActive}</span>
      </FilterButton>
      {services.map((service) => {
        const count = activeCount(service.id);
        return (
          <FilterButton
            key={service.id}
            selected={filter === service.id}
            onClick={() => onChange(service.id)}
          >
            <span className="min-w-0">
              {service.name}
              {!service.is_active && (
                <span className="block text-xs font-medium text-muted">
                  Layanan nonaktif
                </span>
              )}
            </span>
            {count === 0 ? (
              <span className="shrink-0 rounded-full bg-danger-soft px-2 py-0.5 text-xs font-semibold text-danger-ink ring-1 ring-danger-line ring-inset">
                Kosong
              </span>
            ) : (
              <span className="text-muted">{count}</span>
            )}
          </FilterButton>
        );
      })}
      <hr className="my-1 border-divider" />
      <FilterButton
        selected={filter === "general"}
        onClick={() => onChange("general")}
      >
        <span>
          FAQ umum
          <span className="block text-xs font-semibold text-brand-ink">
            Belum ditampilkan bot
          </span>
        </span>
        <span className="text-muted">{generalCount}</span>
      </FilterButton>
    </nav>
  );
}

export default FaqServiceFilter;
