import { useState } from "react";
import { deleteMedia } from "../../api/media.js";

// "Hapus file" under a stored media bubble, with a confirm step inside the bubble (no browser
// dialog). Only the file goes; the message row stays and turns into "[Foto dihapus · ...]".
// onDeleted(message): the answer of DELETE, so the bubble changes even while the socket is down.
function DeleteMediaButton({ messageId, onDeleted }) {
  const [step, setStep] = useState("idle"); // idle | confirm | busy
  const [error, setError] = useState(null);

  async function confirmDelete() {
    setStep("busy");
    setError(null);
    try {
      const message = await deleteMedia(messageId);
      onDeleted(message);
    } catch (failure) {
      setError(failure.message);
      setStep("idle");
    }
  }

  if (step === "idle") {
    return (
      <span className="flex flex-col items-start gap-1">
        <button
          type="button"
          onClick={() => setStep("confirm")}
          className="text-xs font-semibold text-danger-btn-ink underline underline-offset-2 hover:text-danger-title"
        >
          Hapus file
        </button>
        {error && (
          <span role="alert" className="text-xs font-semibold text-danger-ink">
            {error}
          </span>
        )}
      </span>
    );
  }
  return (
    <span
      role="group"
      aria-label="Konfirmasi hapus file"
      className="flex flex-col gap-2 rounded-xl border border-danger-line bg-danger-soft p-2.5 text-xs text-danger-body"
    >
      <span>
        Hapus file ini dari server? Pesannya tetap ada.{" "}
        <strong>Penghapusan tidak bisa dibatalkan.</strong>
      </span>
      <span className="flex gap-2">
        <button
          type="button"
          onClick={confirmDelete}
          disabled={step === "busy"}
          className="inline-flex min-h-8 items-center rounded-lg bg-logout px-3 font-semibold text-white hover:bg-logout-hover disabled:cursor-wait disabled:opacity-60"
        >
          {step === "busy" ? "Menghapus…" : "Hapus"}
        </button>
        <button
          type="button"
          onClick={() => setStep("idle")}
          disabled={step === "busy"}
          className="inline-flex min-h-8 items-center rounded-lg border border-line-strong bg-white px-3 font-semibold text-navy hover:bg-sunken"
        >
          Batal
        </button>
      </span>
    </span>
  );
}

export default DeleteMediaButton;
