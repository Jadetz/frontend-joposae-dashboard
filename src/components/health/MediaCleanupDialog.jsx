import { useLayoutEffect, useRef, useState } from "react";
import { deleteOldMedia, previewOldMedia } from "../../api/media.js";
import { formatBytes } from "../../lib/formatBytes.js";
import {
  PRIMARY_BUTTON_CLASS,
  RADIO_CLASS,
  SECONDARY_BUTTON_CLASS,
} from "../../lib/formStyles.js";
import { formatLongDate } from "../../lib/formatTime.js";
import { describeSaveError } from "../../lib/saveErrors.js";

// The server accepts 7 to 3650 days; these four are what an admin needs.
const AGES = [
  { days: 30, label: "30 hari" },
  { days: 90, label: "3 bulan" },
  { days: 180, label: "6 bulan" },
  { days: 365, label: "1 tahun" },
];
const DEFAULT_DAYS = 180;

// Step 1: pick an age. Nothing is deleted here.
function ChooseAge({ days, onChange, checking, onCheck, onClose }) {
  return (
    <>
      <fieldset disabled={checking} className="flex flex-col gap-1">
        <legend className="mb-1.5 text-sm text-secondary">
          Pilih umur file yang mau dihapus. Jumlah dan ukurannya ditampilkan
          dulu sebelum ada yang dihapus.
        </legend>
        {AGES.map((age) => (
          <label
            key={age.days}
            className="flex min-h-10 cursor-pointer items-center gap-2.5 text-sm"
          >
            <input
              type="radio"
              name="media-age"
              value={age.days}
              checked={days === age.days}
              onChange={() => onChange(age.days)}
              className={RADIO_CLASS}
            />
            Lebih dari {age.label}
          </label>
        ))}
      </fieldset>
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onCheck}
          disabled={checking}
          className={PRIMARY_BUTTON_CLASS}
        >
          {checking ? "Mengecek…" : "Cek file"}
        </button>
        <button
          type="button"
          onClick={onClose}
          className={SECONDARY_BUTTON_CLASS}
        >
          Batal
        </button>
      </div>
    </>
  );
}

// Step 2: what would go, and the only button that deletes.
function ConfirmDelete({ preview, deleting, onDelete, onBack }) {
  const sentBefore = formatLongDate(preview.cutoff);
  if (preview.file_count === 0) {
    return (
      <>
        <p className="rounded-lg bg-sunken p-4 text-sm text-muted inset-shadow-sunken">
          Tidak ada file yang dikirim sebelum {sentBefore}.
        </p>
        <button
          type="button"
          autoFocus
          onClick={onBack}
          className={SECONDARY_BUTTON_CLASS}
        >
          Pilih umur lain
        </button>
      </>
    );
  }
  return (
    <>
      <div className="flex flex-col gap-1 rounded-xl border border-danger-line bg-danger-soft p-4 text-sm text-danger-body">
        <p className="text-lg font-bold text-danger-title">
          {preview.file_count} file · {formatBytes(preview.total_bytes)}
        </p>
        <p>Dikirim pelanggan sebelum {sentBefore}. Pesannya tetap ada.</p>
        <p className="font-bold">Penghapusan tidak bisa dibatalkan.</p>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onDelete}
          disabled={deleting}
          className="inline-flex min-h-11 items-center justify-center rounded-xl bg-logout px-4 text-sm font-semibold text-white hover:bg-logout-hover disabled:cursor-wait disabled:opacity-60"
        >
          {deleting ? "Menghapus…" : `Hapus ${preview.file_count} file`}
        </button>
        {/* Focus starts on the way back: there is no undo */}
        <button
          type="button"
          autoFocus
          onClick={onBack}
          disabled={deleting}
          className={SECONDARY_BUTTON_CLASS}
        >
          Kembali
        </button>
      </div>
    </>
  );
}

function DeleteResult({ result, onClose }) {
  return (
    <>
      <p role="status" className="text-sm font-semibold text-success-ink">
        {result.deleted_count} file dihapus, {formatBytes(result.freed_bytes)}{" "}
        ruang disk kembali.
      </p>
      <button
        type="button"
        autoFocus
        onClick={onClose}
        className={SECONDARY_BUTTON_CLASS}
      >
        Tutup
      </button>
    </>
  );
}

// "Hapus file lama": choose an age, see the count, confirm. The confirm sends back the cutoff and
// count of the preview; when the count no longer matches, the server deletes nothing (409) and
// the dialog returns to step 1.
// step: choose | checking | confirm | deleting | done
function MediaCleanupDialog({ onClose, onDeleted }) {
  const dialogRef = useRef(null);
  const [days, setDays] = useState(DEFAULT_DAYS);
  const [step, setStep] = useState("choose");
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const deleting = step === "deleting";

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
    // Closing while files are being deleted would look like a cancel, and it is not one. Opened
    // again here, because Chrome lets a second Esc through even when the cancel event is refused.
    if (deleting) {
      dialog.showModal();
      return;
    }
    onClose();
  }

  function handleClick(event) {
    if (event.target === event.currentTarget && !deleting) {
      onClose();
    }
  }

  async function handleCheck() {
    setStep("checking");
    setError(null);
    try {
      setPreview(await previewOldMedia(days));
      setStep("confirm");
    } catch (failure) {
      setError(describeSaveError(failure, { staleEdit: false }));
      setStep("choose");
    }
  }

  async function handleDelete() {
    setStep("deleting");
    setError(null);
    try {
      setResult(await deleteOldMedia(preview.cutoff, preview.file_count));
      setStep("done");
    } catch (failure) {
      setError(describeSaveError(failure, { staleEdit: false }));
      setStep("choose");
    }
    // Also after a failure: the request may have deleted files before the answer got lost
    onDeleted();
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="media-cleanup-title"
      onClose={handleClose}
      onClick={handleClick}
      className="animate-enter backdrop:animate-fade m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl bg-card p-0 text-body shadow-xl shadow-navy/16 backdrop:bg-navy/45"
    >
      <div className="flex flex-col gap-4 p-5">
        <h3 id="media-cleanup-title" className="text-lg font-bold text-heading">
          Hapus file lama
        </h3>
        {error && (
          <p
            role="alert"
            className="rounded-xl border border-warning-line bg-warning-banner px-4 py-3 text-sm text-warning-body"
          >
            {error}
          </p>
        )}
        {(step === "choose" || step === "checking") && (
          <ChooseAge
            days={days}
            onChange={setDays}
            checking={step === "checking"}
            onCheck={handleCheck}
            onClose={onClose}
          />
        )}
        {(step === "confirm" || deleting) && (
          <ConfirmDelete
            preview={preview}
            deleting={deleting}
            onDelete={handleDelete}
            onBack={() => setStep("choose")}
          />
        )}
        {step === "done" && <DeleteResult result={result} onClose={onClose} />}
      </div>
    </dialog>
  );
}

export default MediaCleanupDialog;
