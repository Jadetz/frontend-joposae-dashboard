import { useLoadingIndicator } from "../../hooks/useLoadingIndicator.js";
import { SEARCH_MIN_LENGTH } from "../../hooks/useContactList.js";
import CountBadge from "../CountBadge.jsx";
import SectionError from "../SectionError.jsx";
import SkeletonLines from "../SkeletonLines.jsx";
import ContactCard from "./ContactCard.jsx";

const FILTERS = [
  { value: "all", label: "Semua" },
  { value: "active", label: "Lagi aktif" },
  { value: "handed_off", label: "Dialihkan" },
];

// Left column of Percakapan (percakapan-live.png): search, the three tabs, and the cards.
// list: what useContactList returns. typed: the search box as typed (the hook gets it debounced).
function ContactList({
  filter,
  onFilter,
  typed,
  onType,
  list,
  selectedId,
  onSelect,
  className,
}) {
  const showSkeleton = useLoadingIndicator(list.view === "loading");
  const searching = typed.trim().length >= SEARCH_MIN_LENGTH;
  // Held back while the skeleton is up, so the result does not flash under it
  const view = showSkeleton ? "loading" : list.view;

  return (
    <section
      aria-label="Daftar pelanggan"
      className={`min-w-0 flex-col overflow-hidden rounded-2xl border border-line border-b-line-strong bg-card shadow-card ${className}`}
    >
      <div className="@container flex flex-col gap-3 border-b border-divider p-4">
        <label className="flex flex-col gap-1.5 text-sm font-bold text-secondary">
          Cari pelanggan
          <span className="relative flex">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.5-3.5" />
            </svg>
            <input
              type="search"
              value={typed}
              onChange={(event) => onType(event.target.value)}
              maxLength={50}
              placeholder="Nama atau nomor"
              className="min-h-11 w-full rounded-xl border border-line-field bg-field pr-3 pl-9 text-sm font-normal text-body inset-shadow-sunken"
            />
          </span>
        </label>
        {searching ? (
          <p className="text-xs text-muted italic">
            Menampilkan paling banyak 50 hasil. Ketik minimal 4 angka untuk
            mencari berdasarkan nomor.
          </p>
        ) : (
          // Always one row. The column can be as narrow as 17rem, so below 20rem the tabs get smaller
          // instead of wrapping.
          <div
            role="group"
            aria-label="Saring"
            className="-mx-2 flex gap-0.5 rounded-xl bg-track p-1 inset-shadow-track @xs:mx-0 @xs:gap-1"
          >
            {FILTERS.map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={filter === option.value}
                onClick={() => onFilter(option.value)}
                className={`inline-flex min-h-10 flex-auto items-center justify-center gap-1 rounded-lg text-xs font-semibold whitespace-nowrap text-navy @xs:gap-1.5 @xs:px-1 @xs:text-sm ${
                  filter === option.value ? "bg-brand" : ""
                }`}
              >
                {option.label}
                <CountBadge
                  count={list.counts?.[option.value]}
                  label="pelanggan"
                />
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="flex min-h-0 grow flex-col overflow-y-auto p-1.5">
        {showSkeleton && (
          <div role="status" className="p-3">
            <span className="sr-only">Memuat daftar pelanggan…</span>
            <SkeletonLines count={5} lineClassName="h-12" />
          </div>
        )}
        {view === "failed" && (
          <SectionError
            title="Daftar pelanggan"
            error={list.error}
            onRetry={list.retry}
          />
        )}
        {view === "ready" && list.contacts.length === 0 && (
          <p className="m-2 rounded-lg bg-sunken p-4 text-sm text-muted inset-shadow-sunken">
            {searching
              ? "Tidak ada pelanggan yang cocok."
              : "Belum ada pelanggan di daftar ini."}
          </p>
        )}
        {view === "ready" && (
          <ul className="flex animate-enter flex-col gap-0.5">
            {list.contacts.map((card) => (
              <li key={card.contact_id}>
                <ContactCard
                  card={card}
                  selected={card.contact_id === selectedId}
                  onSelect={onSelect}
                  now={list.loadedAt}
                />
              </li>
            ))}
          </ul>
        )}
        {list.hasMore && (
          <button
            type="button"
            onClick={list.loadMore}
            disabled={list.loadingMore}
            className="m-2 inline-flex min-h-10 items-center justify-center rounded-xl border border-line-strong bg-white px-4 text-sm font-semibold text-navy hover:bg-sunken disabled:cursor-wait disabled:opacity-60"
          >
            {list.loadingMore ? "Memuat…" : "Muat lagi"}
          </button>
        )}
      </div>
    </section>
  );
}

export default ContactList;
