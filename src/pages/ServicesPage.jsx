import { useEffect, useRef, useState } from "react";
import { markContentSeen } from "../api/content.js";
import {
  fetchServices,
  reorderServices,
  setServiceActive,
} from "../api/services.js";
import PageHeader from "../components/PageHeader.jsx";
import { PlusIcon } from "../components/icons.jsx";
import SectionBody from "../components/SectionBody.jsx";
import SkeletonLines from "../components/SkeletonLines.jsx";
import ServiceForm from "../components/services/ServiceForm.jsx";
import ServiceList from "../components/services/ServiceList.jsx";
import { useSectionData } from "../hooks/useSectionData.js";
import { CHECKBOX_CLASS, PRIMARY_BUTTON_CLASS } from "../lib/formStyles.js";
import { activeNumbers } from "../lib/menuNumbers.js";
import { moveAmongVisible } from "../lib/reorder.js";
import { describeSaveError, isConflict } from "../lib/saveErrors.js";

// Layanan (layanan.png): the bot menu in order, with an add/edit panel on the right.
// Every change is one request, then the list loads again, so the screen always shows the
// server's order and the server's numbers. No optimistic updates.
function ServicesPage() {
  const [reloadCount, setReloadCount] = useState(0);
  const services = useSectionData(fetchServices, null, reloadCount);
  const [showInactive, setShowInactive] = useState(false);
  // null (panel closed), { mode: "create" }, or { mode: "edit", id }
  const [editing, setEditing] = useState(null);
  // Result of the last toggle or move, shown above the list
  const [rowAction, setRowAction] = useState({ state: "idle" });
  // A message that outlives the form (after a 409 the form closes and the list reloads)
  const [notice, setNotice] = useState(null);
  const seenSent = useRef(false);

  // Once the list has been shown, tell the server this admin has seen the services: the sidebar
  // "perubahan baru" number for Layanan drops on the next page change. Without this call that
  // number would never go down. A failure only means the number stays, so it is not reported.
  useEffect(() => {
    if (services.view === "ready" && !seenSent.current) {
      seenSent.current = true;
      markContentSeen("service").catch(() => {});
    }
  }, [services.view]);

  const reload = () => setReloadCount((count) => count + 1);
  const list = services.data ?? [];
  const visible = showInactive
    ? list
    : list.filter((service) => service.is_active);
  const numbers = activeNumbers(list);
  const editedService =
    editing?.mode === "edit"
      ? (list.find((service) => service.id === editing.id) ?? null)
      : null;

  const formOpen = editing?.mode === "create" || editedService !== null;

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

  function handleToggleActive(service) {
    runRowAction(
      setServiceActive(service.id, !service.is_active, service.updated_at),
    );
  }

  function handleMove(id, direction) {
    const order = moveAmongVisible(
      list.map((service) => service.id),
      visible.map((service) => service.id),
      id,
      direction,
    );
    if (order) {
      runRowAction(reorderServices(order));
    }
  }

  function openForm(nextEditing) {
    setNotice(null);
    setEditing(nextEditing);
  }

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Layanan"
        note="Urutan layanan di halaman ini menjadi urutan nomor yang dilihat pelanggan di menu bot."
        busy={services.busy}
        onReload={reload}
        aside={
          <div className="flex flex-wrap items-center gap-4">
            <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-sm font-semibold text-heading">
              <input
                type="checkbox"
                checked={showInactive}
                onChange={(event) => setShowInactive(event.target.checked)}
                className={CHECKBOX_CLASS}
              />
              Tampilkan yang nonaktif
            </label>
            <button
              type="button"
              onClick={() => openForm({ mode: "create" })}
              className={`${PRIMARY_BUTTON_CLASS} gap-2`}
            >
              <PlusIcon />
              Tambah layanan
            </button>
          </div>
        }
      />

      {/* The second column exists only while the form is open, like the detail on Konsultasi */}
      <div
        className={`grid grid-cols-1 items-start gap-5 ${
          formOpen ? "xl:grid-cols-[minmax(0,1fr)_380px]" : ""
        }`}
      >
        <div className="flex flex-col gap-3">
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
            section={services}
            title="Daftar layanan"
            skeleton={<SkeletonLines count={4} lineClassName="h-20" />}
          >
            {() => (
              <ServiceList
                visible={visible}
                numbers={numbers}
                selectedId={editedService?.id ?? null}
                saving={rowAction.state === "saving"}
                onEdit={(id) => openForm({ mode: "edit", id })}
                onToggleActive={handleToggleActive}
                onMove={handleMove}
              />
            )}
          </SectionBody>
        </div>

        {formOpen && (
          <ServiceForm
            // A new key whenever the row changes on the server, so the fields start from it
            key={
              editedService
                ? `${editedService.id}|${editedService.updated_at}`
                : "new"
            }
            service={editedService}
            number={
              editedService ? numbers.get(editedService.id) : numbers.size + 1
            }
            onCancel={() => setEditing(null)}
            onSaved={() => {
              setEditing(null);
              reload();
            }}
            onConflict={(message) => {
              setEditing(null);
              setNotice(message);
              reload();
            }}
          />
        )}
      </div>
    </div>
  );
}

export default ServicesPage;
