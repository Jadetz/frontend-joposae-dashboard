import { useState } from "react";
import { updateConsultationStatus } from "../../api/consultations.js";
import {
  CANCEL_REASONS,
  CONSULTATION_STATUSES,
  NEXT_STATUSES,
} from "../../lib/consultationStatus.js";
import {
  PRIMARY_BUTTON_CLASS,
  RADIO_CLASS,
  SECONDARY_BUTTON_CLASS,
} from "../../lib/formStyles.js";
import { formatDayClock } from "../../lib/formatTime.js";
import { describeSaveError, isConflict } from "../../lib/saveErrors.js";
import StatusChip from "../StatusChip.jsx";

// PRD: the number on screen stays masked. Only the last 4 digits are shown.
const maskNumber = (number) =>
  number ? `•••• ${String(number).slice(-4)}` : "—";

// What each button means after the admin has checked WhatsApp (konsultasi.png, right panel).
const ACTION_TEXT = {
  pending: {
    title: "Ketemu dan sudah dibalas",
    hint: "Status jadi Sedang ditangani",
  },
  closed: {
    title: "Selesai",
    hint: "Konsultasi beres. Final, tidak bisa diubah lagi",
  },
  cancelled: {
    title: "Batalkan",
    hint: "Pilih alasan: tidak ada pesan, pelanggan batal, atau dobel",
  },
};

function ActionButton({ status, disabled, onClick }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="flex flex-col items-start rounded-xl border border-line-strong bg-white px-3.5 py-2.5 text-left hover:bg-sunken disabled:cursor-wait disabled:opacity-60"
    >
      <span className="text-sm font-semibold text-heading">
        {ACTION_TEXT[status].title}
      </span>
      <span className="text-xs text-muted">{ACTION_TEXT[status].hint}</span>
    </button>
  );
}

// Detail of one consultation. The page puts it in a side panel or in ConsultationSheet.
// The buttons offer only the allowed next statuses; the server checks the transition again and
// answers 409 when someone else changed it first. The two final statuses ask for a second step.
function ConsultationDetail({ consultation, onChanged, onConflict, onClose }) {
  // "closed" or "cancelled" while that choice waits for its second step, else null
  const [openStep, setOpenStep] = useState(null);
  const [reason, setReason] = useState(null);
  const [save, setSave] = useState({ state: "idle" });
  const saving = save.state === "saving";
  const nextStatuses = NEXT_STATUSES[consultation.consultation_status] ?? [];

  function submit(status) {
    setSave({ state: "saving" });
    updateConsultationStatus(
      consultation.consultation_id,
      status,
      status === "cancelled" ? reason : undefined,
    )
      .then(() => onChanged())
      .catch((error) => {
        if (isConflict(error)) {
          onConflict(describeSaveError(error));
          return;
        }
        setSave({ state: "failed", message: describeSaveError(error) });
      });
  }

  const updatedBy = consultation.status_updated_by?.name;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3
            id="consultation-detail-title"
            className="text-lg font-bold text-heading"
          >
            {consultation.display_name ?? "Tanpa nama"}
          </h3>
          <p className="text-sm text-muted">
            #{consultation.consultation_id} ·{" "}
            {consultation.service_name ?? "Umum"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <StatusChip status={consultation.consultation_status} />
          <button
            type="button"
            aria-label="Tutup detail"
            onClick={onClose}
            className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-line-strong bg-white hover:bg-sunken"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              className="size-5"
            >
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
      </div>

      {nextStatuses.length > 0 && (
        <div className="flex flex-col gap-2.5 border-t border-divider pt-4">
          <p className="text-sm font-semibold text-heading">
            Setelah dicek di WA, tandai hasilnya
          </p>
          {nextStatuses.includes("pending") && (
            <ActionButton
              status="pending"
              disabled={saving}
              onClick={() => submit("pending")}
            />
          )}
          {nextStatuses.includes("closed") &&
            (openStep === "closed" ? (
              <div
                role="group"
                aria-label="Konfirmasi selesai"
                className="flex flex-col gap-3 rounded-xl border border-line-strong p-3.5 text-sm"
              >
                <p>
                  <strong className="text-heading">Tandai selesai?</strong>{" "}
                  Status ini tidak bisa diubah lagi.
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => submit("closed")}
                    className={PRIMARY_BUTTON_CLASS}
                  >
                    {saving ? "Menyimpan…" : "Ya, selesai"}
                  </button>
                  {/* Focus starts on the way back: Selesai is final */}
                  <button
                    type="button"
                    autoFocus
                    disabled={saving}
                    onClick={() => setOpenStep(null)}
                    className={SECONDARY_BUTTON_CLASS}
                  >
                    Kembali
                  </button>
                </div>
              </div>
            ) : (
              <ActionButton
                status="closed"
                disabled={saving}
                onClick={() => setOpenStep("closed")}
              />
            ))}
          {nextStatuses.includes("cancelled") &&
            (openStep === "cancelled" ? (
              <fieldset className="flex flex-col gap-2 rounded-xl border border-line-strong p-3.5">
                <legend className="px-1 text-sm font-semibold text-heading">
                  Alasan batal
                </legend>
                {Object.entries(CANCEL_REASONS).map(([value, label]) => (
                  <label
                    key={value}
                    className="flex min-h-10 cursor-pointer items-center gap-2.5 text-sm"
                  >
                    <input
                      type="radio"
                      name="cancel-reason"
                      value={value}
                      checked={reason === value}
                      onChange={() => setReason(value)}
                      className={RADIO_CLASS}
                    />
                    {label}
                  </label>
                ))}
                <div className="mt-1 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={reason === null || saving}
                    onClick={() => submit("cancelled")}
                    className={PRIMARY_BUTTON_CLASS}
                  >
                    {saving ? "Menyimpan…" : "Batalkan"}
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => {
                      setOpenStep(null);
                      setReason(null);
                    }}
                    className={SECONDARY_BUTTON_CLASS}
                  >
                    Kembali
                  </button>
                </div>
              </fieldset>
            ) : (
              <ActionButton
                status="cancelled"
                disabled={saving}
                onClick={() => setOpenStep("cancelled")}
              />
            ))}
          {save.state === "failed" && (
            <p role="alert" className="text-sm text-danger-body">
              {save.message}
            </p>
          )}
        </div>
      )}

      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 border-t border-divider pt-4 text-sm">
        <dt className="text-muted">Nomor</dt>
        <dd className="text-right font-semibold text-heading">
          {maskNumber(consultation.whatsapp_number)}
        </dd>
        {consultation.conversation_id && (
          <>
            <dt className="text-muted">Percakapan asal</dt>
            {/* Plain text until live chat exists in stage 5 */}
            <dd className="text-right font-semibold text-heading">
              #{consultation.conversation_id}
            </dd>
          </>
        )}
        <dt className="text-muted">Dibuat</dt>
        <dd className="text-right font-semibold text-heading">
          {formatDayClock(consultation.created_at)}
        </dd>
      </dl>

      <div className="flex flex-col gap-1 border-t border-divider pt-4 text-sm">
        <p className="font-semibold text-heading">Status terakhir</p>
        {consultation.status_updated_at ? (
          <p className="flex flex-wrap justify-between gap-2">
            <span>
              {CONSULTATION_STATUSES[consultation.consultation_status]?.label ??
                consultation.consultation_status}{" "}
              · {updatedBy ?? "sistem"}
            </span>
            <span className="text-muted">
              {formatDayClock(consultation.status_updated_at)}
            </span>
          </p>
        ) : (
          <p className="text-muted">Belum pernah diubah admin.</p>
        )}
        {consultation.cancel_reason && (
          <p className="text-muted">
            Alasan:{" "}
            {CANCEL_REASONS[consultation.cancel_reason] ??
              consultation.cancel_reason}
          </p>
        )}
      </div>
    </div>
  );
}

export default ConsultationDetail;
