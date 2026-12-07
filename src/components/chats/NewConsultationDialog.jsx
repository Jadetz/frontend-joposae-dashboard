import { useLayoutEffect, useRef, useState } from "react";
import { createConsultation } from "../../api/consultations.js";
import { fetchServices } from "../../api/services.js";
import { useSectionData } from "../../hooks/useSectionData.js";
import { sessionChip } from "../../lib/chatLabels.js";
import {
  FIELD_CLASS,
  LABEL_CLASS,
  PRIMARY_BUTTON_CLASS,
  RADIO_CLASS,
  SECONDARY_BUTTON_CLASS,
} from "../../lib/formStyles.js";
import { formatDayClock } from "../../lib/formatTime.js";
import { describeSaveError } from "../../lib/saveErrors.js";
import SectionBody from "../SectionBody.jsx";
import SkeletonLines from "../SkeletonLines.jsx";

// The API takes null for a consultation without a service. The radio needs a value of its own,
// because null already means "nothing chosen yet"; no service_key can contain a space.
const GENERAL = "tanpa layanan";

// "Buat konsultasi": for a customer who reached the admin without asking the bot for the link.
// sessions: newest first, never empty. onCreated(consultation) gets the new consultation.
function NewConsultationDialog({ sessions, onClose, onCreated }) {
  const dialogRef = useRef(null);
  const services = useSectionData(fetchServices, null, 0);
  const [sessionId, setSessionId] = useState(sessions[0].id);
  const [choice, setChoice] = useState(null);
  const [save, setSave] = useState({ state: "idle" });
  const saving = save.state === "saving";

  // Layout effect, so close() runs while the dialog is still in the page and the focus goes back
  // to the button that opened it (same as ConsultationSheet).
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    document.documentElement.style.overflow = "hidden";
    return () => {
      dialog.close();
      document.documentElement.style.overflow = "";
    };
  }, []);

  function handleClose() {
    const dialog = dialogRef.current;
    // A StrictMode close event arrives after showModal() ran again; an open dialog is not closing.
    if (dialog === null || dialog.open) {
      return;
    }
    // Closing while it is being saved would look like a cancel, and it is not one
    if (saving) {
      dialog.showModal();
      return;
    }
    onClose();
  }

  function handleClick(event) {
    if (event.target === event.currentTarget && !saving) {
      onClose();
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (choice === null || saving) {
      return;
    }
    setSave({ state: "saving" });
    try {
      onCreated(
        await createConsultation(sessionId, choice === GENERAL ? null : choice),
      );
    } catch (error) {
      // A 409 here is a rule (one is still open for this service), and the server says which code
      setSave({
        state: "failed",
        message: describeSaveError(error, { staleEdit: false }),
      });
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="new-consultation-title"
      onClose={handleClose}
      onClick={handleClick}
      className="animate-enter backdrop:animate-fade m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl bg-card p-0 text-body shadow-xl shadow-navy/16 backdrop:bg-navy/45"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-5">
        <div>
          <h3
            id="new-consultation-title"
            className="text-lg font-bold text-heading"
          >
            Buat konsultasi
          </h3>
          <p className="mt-0.5 text-sm text-muted italic">
            Untuk pelanggan yang menghubungi admin tanpa meminta link dari bot.
            Statusnya langsung Sedang ditangani.
          </p>
        </div>
        <label className="flex flex-col gap-1.5">
          <span className={LABEL_CLASS}>Sesi percakapan</span>
          <select
            value={sessionId}
            disabled={saving}
            onChange={(event) => setSessionId(Number(event.target.value))}
            className={FIELD_CLASS}
          >
            {sessions.map((session) => (
              <option key={session.id} value={session.id}>
                #{session.id} · {formatDayClock(session.started_at)} ·{" "}
                {sessionChip(session.status).label}
              </option>
            ))}
          </select>
        </label>
        <SectionBody
          section={services}
          title="Daftar layanan"
          skeleton={<SkeletonLines count={4} lineClassName="h-6" />}
        >
          {(rows) => (
            <fieldset disabled={saving} className="flex flex-col gap-0.5">
              <legend className={`mb-1 ${LABEL_CLASS}`}>Layanan</legend>
              {[
                ...rows
                  .filter((service) => service.is_active)
                  .map((service) => ({
                    value: service.service_key,
                    label: service.name,
                  })),
                { value: GENERAL, label: "Umum, tidak terikat satu layanan" },
              ].map((option) => (
                <label
                  key={option.value}
                  className="flex min-h-10 cursor-pointer items-center gap-2.5 text-sm"
                >
                  <input
                    type="radio"
                    name="consultation-service"
                    value={option.value}
                    checked={choice === option.value}
                    onChange={() => setChoice(option.value)}
                    className={RADIO_CLASS}
                  />
                  {option.label}
                </label>
              ))}
            </fieldset>
          )}
        </SectionBody>
        {save.state === "failed" && (
          <p role="alert" className="text-sm text-danger-body">
            {save.message}
          </p>
        )}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="submit"
            disabled={choice === null || saving}
            className={PRIMARY_BUTTON_CLASS}
          >
            {saving ? "Menyimpan…" : "Simpan"}
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            className={SECONDARY_BUTTON_CLASS}
          >
            Batal
          </button>
        </div>
      </form>
    </dialog>
  );
}

export default NewConsultationDialog;
