import { useEffect, useRef, useState } from "react";
import { fetchContentChanges, markContentSeen } from "../api/content.js";
import { fetchFaqs, reorderFaqs, setFaqActive } from "../api/faqs.js";
import { fetchServices } from "../api/services.js";
import { SERVER_NOT_READY } from "../api/stage4.js";
import Card from "../components/Card.jsx";
import NewPill from "../components/NewPill.jsx";
import PageHeader from "../components/PageHeader.jsx";
import SectionBody from "../components/SectionBody.jsx";
import ServerPendingCard from "../components/ServerPendingCard.jsx";
import SkeletonLines from "../components/SkeletonLines.jsx";
import ChangesFeed from "../components/faq/ChangesFeed.jsx";
import FaqForm from "../components/faq/FaqForm.jsx";
import FaqList from "../components/faq/FaqList.jsx";
import FaqServiceFilter from "../components/faq/FaqServiceFilter.jsx";
import RevisionPanel from "../components/faq/RevisionPanel.jsx";
import { useSectionData } from "../hooks/useSectionData.js";
import { PRIMARY_BUTTON_CLASS } from "../lib/formStyles.js";
import { activeNumbers } from "../lib/menuNumbers.js";
import { moveAmongVisible } from "../lib/reorder.js";
import { describeSaveError, isConflict } from "../lib/saveErrors.js";

// The FAQs a filter shows: one service, FAQ umum (service_id null), or all of them.
function rowsFor(faqs, filter) {
  if (filter === "all") {
    return faqs;
  }
  const serviceId = filter === "general" ? null : filter;
  return faqs.filter((faq) => faq.service_id === serviceId);
}

// FAQ (faq-ubah.png, faq-riwayat.png): the change feed on top, then filter, list, and a right
// panel that is either the add/edit form or one FAQ's history. Like Layanan, every change is
// one request and the lists load again afterwards.
function FaqPage() {
  const [reloadCount, setReloadCount] = useState(0);
  const faqs = useSectionData(fetchFaqs, null, reloadCount);
  const services = useSectionData(fetchServices, null, reloadCount);
  const changes = useSectionData(fetchContentChanges, "faq", reloadCount);
  // null = the first service (or "all" when there is none); otherwise "all", "general" or an id
  const [chosenFilter, setChosenFilter] = useState(null);
  // null, { mode: "create" }, { mode: "edit", id }, or { mode: "history", id }
  const [panel, setPanel] = useState(null);
  const [rowAction, setRowAction] = useState({ state: "idle" });
  const [notice, setNotice] = useState(null);
  const seenSent = useRef(false);

  // Once the feed has been shown, tell the server this admin has seen it. The "Baru" pills stay
  // until the next load, and the sidebar number drops on the next page change. A failure only
  // means the pills show again next time, so it is not reported.
  useEffect(() => {
    if (changes.view === "ready" && !seenSent.current) {
      seenSent.current = true;
      markContentSeen("faq").catch(() => {});
    }
  }, [changes.view]);

  const reload = () => setReloadCount((count) => count + 1);
  const notReady = [faqs, services].some(
    (section) => section.error?.code === SERVER_NOT_READY,
  );
  const faqList = faqs.data ?? [];
  const serviceList = services.data ?? [];
  const serviceNames = new Map(
    serviceList.map((service) => [service.id, service.name]),
  );
  const filter = chosenFilter ?? serviceList[0]?.id ?? "all";
  const rows = rowsFor(faqList, filter);
  const isServiceFilter = typeof filter === "number";
  // The bot numbers only the active FAQs of one service; FAQ umum is not shown at all.
  const numbers = isServiceFilter ? activeNumbers(rows) : new Map();
  const newIds = new Set(
    (changes.data ?? [])
      .filter((change) => change.is_new)
      .map((change) => change.entity_id),
  );
  const newCount = newIds.size;
  const panelFaq =
    panel?.mode === "edit" || panel?.mode === "history"
      ? (faqList.find((faq) => faq.id === panel.id) ?? null)
      : null;

  let listTitle = "Semua layanan";
  if (filter === "general") {
    listTitle = "FAQ umum";
  } else if (isServiceFilter) {
    listTitle = serviceNames.get(filter) ?? "Layanan";
  }

  function runRowAction(request) {
    setRowAction({ state: "saving" });
    setNotice(null);
    request
      .then(() => {
        setRowAction({ state: "idle" });
        reload();
      })
      .catch((error) => {
        setRowAction({ state: "failed", message: describeSaveError(error) });
        if (isConflict(error)) {
          reload();
        }
      });
  }

  function handleMove(id, direction) {
    const ids = rows.map((faq) => faq.id);
    // Inside one list every row is visible, so the full list and the visible list are the same.
    const order = moveAmongVisible(ids, ids, id, direction);
    if (order) {
      runRowAction(reorderFaqs(filter === "general" ? null : filter, order));
    }
  }

  function openPanel(nextPanel) {
    setNotice(null);
    setPanel(nextPanel);
  }

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        eyebrow="Isi menu bot"
        title="FAQ"
        note="Pertanyaan yang dijawab bot, lengkap dengan riwayat siapa mengubah apa"
        busy={faqs.busy || services.busy || changes.busy}
        onReload={reload}
        aside={
          !notReady && (
            <button
              type="button"
              onClick={() => openPanel({ mode: "create" })}
              className={PRIMARY_BUTTON_CLASS}
            >
              Tambah FAQ
            </button>
          )
        }
      />

      {notReady ? (
        <ServerPendingCard
          title="Daftar FAQ dan riwayat perubahan"
          description="Tambah, ubah, urutkan, dan nonaktifkan FAQ, plus riwayat siapa mengubah apa."
        />
      ) : (
        <>
          <Card
            title="Perubahan 7 hari terakhir"
            subtitle={
              changes.data
                ? `Semua layanan · ${changes.data.length} perubahan`
                : null
            }
            action={
              newCount > 0 && (
                <span className="flex items-center gap-2 text-sm text-muted">
                  <NewPill /> = diubah admin lain sejak Anda terakhir membuka
                </span>
              )
            }
          >
            {changes.error?.code === SERVER_NOT_READY ? (
              <p className="text-sm text-muted">
                Riwayat perubahan menunggu server tahap 4.
              </p>
            ) : (
              <SectionBody
                section={changes}
                title="Perubahan 7 hari terakhir"
                skeleton={<SkeletonLines count={3} lineClassName="h-10" />}
              >
                {(data) => (
                  <ChangesFeed
                    changes={data}
                    selectedId={panel?.mode === "history" ? panel.id : null}
                    onOpen={(id) => openPanel({ mode: "history", id })}
                  />
                )}
              </SectionBody>
            )}
          </Card>

          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[220px_minmax(0,1fr)] 2xl:grid-cols-[220px_minmax(0,1fr)_360px]">
            <SectionBody
              section={services}
              title="Daftar layanan"
              skeleton={<SkeletonLines count={5} lineClassName="h-9" />}
            >
              {() => (
                <FaqServiceFilter
                  services={serviceList}
                  faqs={faqList}
                  filter={filter}
                  onChange={setChosenFilter}
                />
              )}
            </SectionBody>

            <div className="flex min-w-0 flex-col gap-3">
              {notice && (
                <p
                  role="status"
                  className="rounded-xl border border-warning-line bg-warning-banner px-4 py-3 text-sm text-warning-body"
                >
                  {notice}
                </p>
              )}
              {rowAction.state === "failed" && (
                <p
                  role="alert"
                  className="rounded-xl border border-danger-line bg-danger-soft px-4 py-3 text-sm text-danger-body"
                >
                  {rowAction.message}
                </p>
              )}
              <SectionBody
                section={faqs}
                title="Daftar FAQ"
                skeleton={<SkeletonLines count={6} lineClassName="h-14" />}
              >
                {() => (
                  <FaqList
                    title={listTitle}
                    rows={rows}
                    numbers={numbers}
                    serviceNames={filter === "all" ? serviceNames : null}
                    newIds={newIds}
                    selectedId={panelFaq?.id ?? null}
                    movable={filter !== "all"}
                    saving={rowAction.state === "saving"}
                    onToggleActive={(faq) =>
                      runRowAction(
                        setFaqActive(faq.id, !faq.is_active, faq.updated_at),
                      )
                    }
                    onMove={handleMove}
                    onEdit={(id) => openPanel({ mode: "edit", id })}
                    onHistory={(id) => openPanel({ mode: "history", id })}
                  />
                )}
              </SectionBody>
            </div>

            {/* Under 1536 px the panel takes the full width below the list */}
            <div className="lg:col-span-2 2xl:col-span-1">
              {(panel?.mode === "create" || panel?.mode === "edit") &&
                (panel.mode === "create" || panelFaq) && (
                  <FaqForm
                    key={
                      panelFaq ? `${panelFaq.id}|${panelFaq.updated_at}` : "new"
                    }
                    faq={panelFaq}
                    services={serviceList}
                    defaultServiceId={isServiceFilter ? filter : null}
                    onCancel={() => setPanel(null)}
                    onSaved={() => {
                      setPanel(null);
                      reload();
                    }}
                    onConflict={(message) => {
                      setPanel(null);
                      setNotice(message);
                      reload();
                    }}
                  />
                )}
              {panel?.mode === "history" && panelFaq && (
                <RevisionPanel
                  key={`${panelFaq.id}|${panelFaq.updated_at}`}
                  faq={panelFaq}
                  number={
                    panelFaq.service_id === null
                      ? undefined
                      : activeNumbers(
                          rowsFor(faqList, panelFaq.service_id),
                        ).get(panelFaq.id)
                  }
                  serviceNames={serviceNames}
                  onClose={() => setPanel(null)}
                />
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default FaqPage;
