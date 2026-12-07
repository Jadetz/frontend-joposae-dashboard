import { useState } from "react";
import { Link } from "react-router";
import {
  fetchConsultation,
  updateConsultationStatus,
} from "../../api/consultations.js";
import { useSectionData } from "../../hooks/useSectionData.js";
import {
  CANCEL_REASONS,
  NEXT_STATUSES,
  sourcePhrase,
} from "../../lib/consultationStatus.js";
import {
  PRIMARY_BUTTON_CLASS,
  RADIO_CLASS,
  SECONDARY_BUTTON_CLASS,
} from "../../lib/formStyles.js";
import { formatDayClock } from "../../lib/formatTime.js";
import { describeSaveError, isConflict } from "../../lib/saveErrors.js";
import SectionBody from "../SectionBody.jsx";
import SkeletonLines from "../SkeletonLines.jsx";
import ChatActions from "./ChatActions.jsx";
import ConsultationBadge from "./ConsultationBadge.jsx";
import StatusHistory from "./StatusHistory.jsx";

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
// consultation: the row of the list, so the panel fills at once; the history and the wa.me text are
// asked for here and may arrive, or fail, on their own.
// The buttons offer only the allowed next statuses; the server checks the transition again and
// answers 409 when someone else changed it first. The two final statuses ask for a second step.
function ConsultationDetail({ consultation, onChanged, onConflict, onClose }) {
  const detail = useSectionData(
    fetchConsultation,
    consultation.consultation_id,
    0,
  );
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
            {consultation.service_name ?? "Umum"} ·{" "}
            {sourcePhrase(consultation.source)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <ConsultationBadge consultation={consultation} />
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

      <ChatActions
        consultation={consultation}
        canGreet={nextStatuses.length > 0}
      />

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
          {consultation.masked_number}
        </dd>
        <dt className="text-muted">Percakapan asal</dt>
        <dd className="text-right">
          {/* The contact travels in the history state, not in the URL (see ChatsPage) */}
          <Link
            to="/percakapan"
            state={{
              contact: {
                contact_id: consultation.contact_id,
                name: consultation.display_name,
                masked_number: consultation.masked_number,
                id_kind: consultation.id_kind,
              },
            }}
            className="font-semibold text-link underline underline-offset-2 hover:text-navy"
          >
            Buka #{consultation.conversation_id}
          </Link>
        </dd>
        <dt className="text-muted">Dibuat</dt>
        <dd className="text-right font-semibold text-heading">
          {formatDayClock(consultation.created_at)}
        </dd>
        {consultation.asked_again_at && (
          <>
            <dt className="text-muted">Menanyakan lagi</dt>
            <dd className="text-right font-semibold text-warning-ink">
              {formatDayClock(consultation.asked_again_at)}
            </dd>
          </>
        )}
      </dl>

      <div className="border-t border-divider pt-4 text-sm">
        <SectionBody
          section={detail}
          title="Riwayat status"
          skeleton={<SkeletonLines count={3} />}
          compact
        >
          {(data) => (
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <h4 className="font-semibold text-heading">Riwayat status</h4>
                <StatusHistory history={data.history} />
              </div>
              {data.source === "bot" && (
                <div className="flex flex-col gap-2">
                  <h4 className="font-semibold text-heading">
                    Teks yang terisi di WhatsApp pelanggan
                  </h4>
                  <p className="rounded-xl border border-warning-line border-b-bubble-bot-edge bg-warning-soft px-3.5 py-3 wrap-break-word">
                    {data.wa_text}
                  </p>
                </div>
              )}
            </div>
          )}
        </SectionBody>
      </div>
    </div>
  );
}

export default ConsultationDetail;
