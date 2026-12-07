import { useEffect, useState, useSyncExternalStore } from "react";
import { useSearchParams } from "react-router";
import { fetchConsultations } from "../api/consultations.js";
import ConsultationTable from "../components/ConsultationTable.jsx";
import CountBadge from "../components/CountBadge.jsx";
import PageHeader from "../components/PageHeader.jsx";
import TableSkeleton from "../components/TableSkeleton.jsx";
import ConsultationDetail from "../components/consultations/ConsultationDetail.jsx";
import ConsultationSheet from "../components/consultations/ConsultationSheet.jsx";
import { useLoadingIndicator } from "../hooks/useLoadingIndicator.js";
import { CONSULTATION_STATUSES } from "../lib/consultationStatus.js";

// Filter buttons: "all" first, then every status in workflow order.
const FILTERS = [
  { value: "all", label: "Semua" },
  ...Object.keys(CONSULTATION_STATUSES).map((status) => ({
    value: status,
    label: CONSULTATION_STATUSES[status].tabLabel,
  })),
];
// ?status= opens the page on that tab (the Belum ada kabar card on Ringkasan links here).
// Only a known status is used; anything else in the URL falls back to "all" and is never shown.
const initialFilter = (status) =>
  status !== null && Object.hasOwn(CONSULTATION_STATUSES, status)
    ? status
    : "all";
// How many rows a filter tab would show
const countFor = (consultations, filterValue) =>
  filterValue === "all"
    ? consultations.length
    : consultations.filter(
        (consultation) => consultation.consultation_status === filterValue,
      ).length;

// Tailwind's xl breakpoint: from here the detail fits beside the table.
const wideScreen = window.matchMedia("(min-width: 80rem)");
const subscribeToWideScreen = (onChange) => {
  wideScreen.addEventListener("change", onChange);
  return () => wideScreen.removeEventListener("change", onChange);
};

function ConsultationsPage() {
  const isWide = useSyncExternalStore(
    subscribeToWideScreen,
    () => wideScreen.matches,
  );
  const [searchParams] = useSearchParams();
  const [statusFilter, setStatusFilter] = useState(() =>
    initialFilter(searchParams.get("status")),
  );
  // One state for the request: "loading", then "ready" with rows or "failed" with an error.
  // answers: the reloadCount this result belongs to, so a newer count means still loading.
  const [request, setRequest] = useState({ state: "loading" });
  // Bumped after a status change; the old rows stay on screen until the new list arrives.
  const [reloadCount, setReloadCount] = useState(0);
  const [selectedId, setSelectedId] = useState(null);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    fetchConsultations(controller.signal)
      .then((consultations) =>
        setRequest({ state: "ready", consultations, answers: reloadCount }),
      )
      .catch((error) => {
        if (controller.signal.aborted) {
          return;
        }
        setRequest({ state: "failed", error, answers: reloadCount });
      });
    // StrictMode mounts twice in development; cancel the first request.
    return () => controller.abort();
  }, [reloadCount]);

  const showSkeleton = useLoadingIndicator(request.state === "loading");
  // While the skeleton is still up, hold the result back so it does not flash under it.
  const view = showSkeleton ? "loading" : request.state;

  const consultations = request.state === "ready" ? request.consultations : [];
  const visibleConsultations =
    statusFilter === "all"
      ? consultations
      : consultations.filter(
          (consultation) => consultation.consultation_status === statusFilter,
        );
  const selected =
    consultations.find(
      (consultation) => consultation.consultation_id === selectedId,
    ) ?? null;
  const reload = () => setReloadCount((count) => count + 1);
  const closeDetail = () => {
    setNotice(null);
    setSelectedId(null);
  };

  const noticeBox = notice && (
    <p
      role="status"
      className="rounded-xl border border-warning-line bg-warning-banner px-4 py-3 text-sm text-warning-body"
    >
      {notice}
    </p>
  );
  const detail = selected && (
    <ConsultationDetail
      // A new key when the row changes, so a half-chosen step does not linger
      key={`${selected.consultation_id}|${selected.consultation_status}`}
      consultation={selected}
      onChanged={reload}
      onConflict={(message) => {
        setNotice(message);
        reload();
      }}
      onClose={closeDetail}
    />
  );

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Konsultasi"
        note="Pelanggan di sini meminta link ke WhatsApp admin. Cek chat-nya di WhatsApp, lalu tandai hasilnya."
        busy={request.answers !== reloadCount}
        onReload={reload}
      />
      <div
        role="group"
        aria-label="Saring status"
        className="inline-flex flex-wrap gap-1 self-start rounded-xl bg-track p-1 inset-shadow-track"
      >
        {FILTERS.map((filter) => (
          <button
            key={filter.value}
            type="button"
            aria-pressed={statusFilter === filter.value}
            onClick={() => setStatusFilter(filter.value)}
            className={`inline-flex min-h-9.5 items-center gap-1.5 rounded-lg border border-transparent px-2 text-sm font-semibold whitespace-nowrap text-navy sm:gap-2 sm:px-3.5 ${
              statusFilter === filter.value ? "bg-brand" : ""
            }`}
          >
            {filter.label}
            {view === "ready" && (
              <CountBadge
                count={countFor(consultations, filter.value)}
                label="konsultasi"
              />
            )}
          </button>
        ))}
      </div>
      {showSkeleton && <TableSkeleton label="Memuat data konsultasi…" />}
      {view === "failed" && (
        <div
          role="alert"
          className="rounded-lg border border-danger-line bg-danger-soft p-4 text-sm"
        >
          <p className="font-semibold text-danger-title">
            Gagal memuat
            {request.error.refCode && ` · kode ${request.error.refCode}`}
          </p>
          <p className="mt-1 text-danger-body">{request.error.message}</p>
        </div>
      )}
      {(isWide || !selected) && noticeBox}
      {view === "ready" && (
        // The second column exists only while a row is open: with no detail panel the table card
        // and its columns use the full width instead of leaving an empty 360 px strip on the right.
        <div
          className={`grid grid-cols-1 items-start gap-5 ${
            selected ? "xl:grid-cols-[minmax(0,1fr)_360px]" : ""
          }`}
        >
          {visibleConsultations.length === 0 ? (
            <p className="rounded-lg bg-sunken p-4 text-sm text-muted inset-shadow-sunken">
              Belum ada konsultasi di daftar ini.
            </p>
          ) : (
            <ConsultationTable
              consultations={visibleConsultations}
              selectedId={selected?.consultation_id ?? null}
              onSelect={(id) => {
                setNotice(null);
                setSelectedId(id);
              }}
            />
          )}
          {selected && isWide && (
            <section
              aria-labelledby="consultation-detail-title"
              className="sticky top-6 rounded-2xl border border-line border-b-line-strong bg-card p-5 shadow-card"
            >
              {detail}
            </section>
          )}
          {/* The sheet covers the page, so a notice has to show inside it */}
          {selected && !isWide && (
            <ConsultationSheet onClose={closeDetail}>
              {noticeBox}
              {detail}
            </ConsultationSheet>
          )}
        </div>
      )}
    </div>
  );
}

export default ConsultationsPage;
