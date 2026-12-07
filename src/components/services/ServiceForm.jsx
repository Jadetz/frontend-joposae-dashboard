import { useEffect, useRef, useState } from "react";
import { createService, updateService } from "../../api/services.js";
import {
  CHECKBOX_CLASS,
  FIELD_CLASS,
  LABEL_CLASS,
  PRIMARY_BUTTON_CLASS,
  SECONDARY_BUTTON_CLASS,
} from "../../lib/formStyles.js";
import { formatDayClock } from "../../lib/formatTime.js";
import { describeSaveError, isConflict } from "../../lib/saveErrors.js";

// Same limits as the server (MD/kontrak-api-tahap-4.md section 2). The server checks them again.
const NAME_MAX = 100;
const SUMMARY_MAX = 255;
const DESCRIPTION_MAX = 2000;
const SERVICE_KEY_PATTERN = /^[a-z0-9_]{2,40}$/;

// Empty optional text is stored as null, as the server does.
const emptyToNull = (text) => (text.trim() === "" ? null : text.trim());

// The menu line exactly as botService.js showMainMenu writes it: "N. *Name*" then "_summary_".
function BotMenuPreview({ number, name, summary }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className={LABEL_CLASS}>Tampil di menu bot</span>
      {number ? (
        <div className="rounded-xl border border-warning-line border-b-bubble-bot-edge bg-warning-soft px-3.5 py-3 text-sm">
          <p className="font-bold text-heading">
            {number}. {name.trim() || "Nama layanan"}
          </p>
          <p className="text-secondary italic">
            {summary.trim() || "Ringkasan layanan belum tersedia"}
          </p>
        </div>
      ) : (
        <p className="rounded-xl bg-sunken px-3.5 py-3 text-sm text-muted inset-shadow-sunken">
          Nonaktif: tidak tampil di menu bot.
        </p>
      )}
    </div>
  );
}

// Add or edit one service (layanan.png, right panel).
// service: the row being edited, or null to add one. number: its place in the bot menu
// (for a new active service, the next number). onSaved() / onConflict() let the page reload.
function ServiceForm({ service, number, onCancel, onSaved, onConflict }) {
  const isNew = service === null;
  const [name, setName] = useState(service?.name ?? "");
  const [serviceKey, setServiceKey] = useState("");
  const [summary, setSummary] = useState(service?.summary ?? "");
  const [description, setDescription] = useState(service?.description ?? "");
  const [isActive, setIsActive] = useState(true);
  const [save, setSave] = useState({ state: "idle" });
  const panelRef = useRef(null);
  const firstFieldRef = useRef(null);

  // Below 1280 px the panel sits under the list: bring it into view and put the cursor in it.
  useEffect(() => {
    panelRef.current.scrollIntoView({ block: "nearest", behavior: "smooth" });
    firstFieldRef.current.focus({ preventScroll: true });
  }, []);

  const keyValid = !isNew || SERVICE_KEY_PATTERN.test(serviceKey);
  const canSave = name.trim() !== "" && keyValid && save.state !== "saving";

  function handleSubmit(event) {
    event.preventDefault();
    if (!canSave) {
      return;
    }
    setSave({ state: "saving" });
    const request = isNew
      ? createService({
          service_key: serviceKey,
          name: name.trim(),
          summary: emptyToNull(summary),
          description: emptyToNull(description),
          is_active: isActive,
        })
      : updateService(service.id, {
          name: name.trim(),
          summary: emptyToNull(summary),
          description: emptyToNull(description),
          expected_updated_at: service.updated_at,
        });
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

  const previewNumber = isNew ? (isActive ? number : null) : number;

  return (
    <section
      ref={panelRef}
      aria-labelledby="service-form-title"
      className="animate-enter rounded-2xl border border-line border-b-line-strong bg-card p-5 shadow-card xl:sticky xl:top-6"
    >
      <h3 id="service-form-title" className="text-lg font-bold text-heading">
        {isNew ? "Tambah layanan" : "Ubah layanan"}
      </h3>
      {!isNew && (
        <p className="mt-0.5 text-sm text-muted">
          Terakhir diubah {service.updated_by?.name ?? "lewat database"} ·{" "}
          {formatDayClock(service.updated_at)}
        </p>
      )}

      <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-4">
        <label className="flex flex-col gap-1.5">
          <span className={LABEL_CLASS}>Nama layanan</span>
          <input
            ref={firstFieldRef}
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={NAME_MAX}
            required
            className={FIELD_CLASS}
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className={LABEL_CLASS}>Kode layanan</span>
          {isNew ? (
            <input
              value={serviceKey}
              onChange={(event) =>
                setServiceKey(event.target.value.trim().toLowerCase())
              }
              maxLength={40}
              required
              aria-invalid={serviceKey !== "" && !keyValid}
              aria-describedby="service-key-help"
              placeholder="contoh: pdam"
              className={`${FIELD_CLASS} font-mono`}
            />
          ) : (
            <span className="flex items-center gap-2 rounded-xl border border-line-field bg-sunken px-3.5 py-2.5 font-mono text-sm text-secondary">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="size-4 text-muted"
              >
                <rect x="5" y="11" width="14" height="9" rx="2" />
                <path d="M8 11V8a4 4 0 0 1 8 0v3" />
              </svg>
              {service.service_key}
            </span>
          )}
          <span id="service-key-help" className="text-xs text-muted">
            {isNew
              ? "Huruf kecil, angka, atau garis bawah, 2–40 karakter. Tidak bisa diubah setelah dibuat."
              : "Dikunci setelah dibuat, karena dipakai bot sebagai penanda layanan."}
          </span>
        </label>

        <label className="flex flex-col gap-1.5">
          <span className={LABEL_CLASS}>Ringkasan</span>
          <textarea
            value={summary}
            onChange={(event) => setSummary(event.target.value)}
            maxLength={SUMMARY_MAX}
            rows={2}
            placeholder="Teks pendek di menu utama bot, maksimal 255 karakter"
            className={FIELD_CLASS}
          />
          <span className="text-right text-xs text-muted">
            {summary.length}/{SUMMARY_MAX}
          </span>
        </label>

        <label className="flex flex-col gap-1.5">
          <span className={LABEL_CLASS}>Deskripsi</span>
          <textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            maxLength={DESCRIPTION_MAX}
            rows={4}
            placeholder="Dikirim bot saat pelanggan memilih Lihat informasi layanan"
            className={FIELD_CLASS}
          />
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

        <BotMenuPreview number={previewNumber} name={name} summary={summary} />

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

export default ServiceForm;
