import { useEffect, useRef, useState } from "react";
import { createFaq, updateFaq } from "../../api/faqs.js";
import {
  CHECKBOX_CLASS,
  FIELD_CLASS,
  LABEL_CLASS,
  PRIMARY_BUTTON_CLASS,
  SECONDARY_BUTTON_CLASS,
} from "../../lib/formStyles.js";
import { formatDayClock } from "../../lib/formatTime.js";
import { describeSaveError, isConflict } from "../../lib/saveErrors.js";

// Same limits as the server (MD/kontrak-api-tahap-4.md section 3).
const QUESTION_MAX = 300;
const ANSWER_MAX = 3000;
// The select's value for FAQ umum. A <select> holds text, so null needs a stand-in.
const GENERAL = "";

const toSelectValue = (serviceId) =>
  serviceId === null ? GENERAL : String(serviceId);
const fromSelectValue = (value) => (value === GENERAL ? null : Number(value));

// The reply exactly as botService.js sends it: "*question*" then the answer on the next line.
function BotAnswerPreview({ question, answer }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className={LABEL_CLASS}>Tampil di bot</span>
      <div className="rounded-xl border border-warning-line border-b-bubble-bot-edge bg-warning-soft px-3.5 py-3 text-sm">
        <p className="font-bold text-heading">
          {question.trim() || "Pertanyaan"}
        </p>
        <p className="mt-1 whitespace-pre-wrap text-secondary">
          {answer.trim() || "Jawaban"}
        </p>
      </div>
    </div>
  );
}

// Add or edit one FAQ (faq-ubah.png, right panel). faq: the row being edited, or null to add.
// defaultServiceId: the service chosen on the left, so a new FAQ lands where the admin is looking.
// defaultQuestion: a customer's question to start from (Jadikan FAQ), else empty.
function FaqForm({
  faq,
  services,
  defaultServiceId,
  defaultQuestion,
  onCancel,
  onSaved,
  onConflict,
}) {
  const isNew = faq === null;
  const [serviceValue, setServiceValue] = useState(
    toSelectValue(isNew ? defaultServiceId : faq.service_id),
  );
  const [question, setQuestion] = useState(faq?.question ?? defaultQuestion);
  const [answer, setAnswer] = useState(faq?.answer ?? "");
  const [isActive, setIsActive] = useState(true);
  const [save, setSave] = useState({ state: "idle" });
  const panelRef = useRef(null);
  const firstFieldRef = useRef(null);

  useEffect(() => {
    panelRef.current.scrollIntoView({ block: "nearest", behavior: "smooth" });
    firstFieldRef.current.focus({ preventScroll: true });
  }, []);

  const canSave =
    question.trim() !== "" && answer.trim() !== "" && save.state !== "saving";

  function handleSubmit(event) {
    event.preventDefault();
    if (!canSave) {
      return;
    }
    setSave({ state: "saving" });
    const fields = {
      service_id: fromSelectValue(serviceValue),
      question: question.trim(),
      answer: answer.trim(),
    };
    const request = isNew
      ? createFaq({ ...fields, is_active: isActive })
      : updateFaq(faq.id, { ...fields, expected_updated_at: faq.updated_at });
    request
      .then(() => onSaved())
      .catch((error) => {
        if (isConflict(error)) {
          onConflict(describeSaveError(error));
          return;
        }
        setSave({ state: "failed", message: describeSaveError(error) });
      });
  }

  return (
    <section
      ref={panelRef}
      aria-labelledby="faq-form-title"
      className="animate-enter rounded-2xl border border-line border-b-line-strong bg-card p-5 shadow-card xl:sticky xl:top-6"
    >
      <h3 id="faq-form-title" className="text-lg font-bold text-heading">
        {isNew ? "Tambah FAQ" : "Ubah FAQ"}
      </h3>
      {!isNew && (
        <p className="mt-0.5 text-sm text-muted">
          Terakhir diubah {faq.updated_by?.name ?? "lewat database"} ·{" "}
          {formatDayClock(faq.updated_at)}
        </p>
      )}

      <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-4">
        <label className="flex flex-col gap-1.5">
          <span className={LABEL_CLASS}>Layanan</span>
          <select
            ref={firstFieldRef}
            value={serviceValue}
            onChange={(event) => setServiceValue(event.target.value)}
            className={FIELD_CLASS}
          >
            {services.map((service) => (
              <option key={service.id} value={String(service.id)}>
                {service.name}
                {service.is_active ? "" : " (nonaktif)"}
              </option>
            ))}
            <option value={GENERAL}>FAQ umum (belum tampil di bot)</option>
          </select>
        </label>

        <label className="flex flex-col gap-1.5">
          <span className={LABEL_CLASS}>Pertanyaan</span>
          <textarea
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            maxLength={QUESTION_MAX}
            rows={2}
            required
            className={FIELD_CLASS}
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className={LABEL_CLASS}>Jawaban</span>
          <textarea
            value={answer}
            onChange={(event) => setAnswer(event.target.value)}
            maxLength={ANSWER_MAX}
            rows={5}
            required
            className={FIELD_CLASS}
          />
          <span className="text-right text-xs text-muted">
            {answer.length}/{ANSWER_MAX}
          </span>
        </label>

        {isNew && (
          <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-sm font-semibold text-heading">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(event) => setIsActive(event.target.checked)}
              className={CHECKBOX_CLASS}
            />
            Aktif di bot
          </label>
        )}

        <BotAnswerPreview question={question} answer={answer} />

        {save.state === "failed" && (
          <p role="alert" className="text-sm text-danger-body">
            {save.message}
          </p>
        )}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="submit"
            disabled={!canSave}
            className={PRIMARY_BUTTON_CLASS}
          >
            {save.state === "saving" ? "Menyimpan…" : "Simpan"}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className={SECONDARY_BUTTON_CLASS}
          >
            Batal
          </button>
        </div>
      </form>
    </section>
  );
}

export default FaqForm;
