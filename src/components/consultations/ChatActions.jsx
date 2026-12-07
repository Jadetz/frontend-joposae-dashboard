import { useState } from "react";
import {
  PRIMARY_BUTTON_CLASS,
  SECONDARY_BUTTON_CLASS,
} from "../../lib/formStyles.js";
import { openChat } from "../../lib/openChat.js";
import { describeSaveError } from "../../lib/saveErrors.js";
import { ChatIcon, CopyIcon, PencilIcon, SearchIcon } from "../icons.jsx";

const codeHint = (consultation) =>
  consultation.source === "admin"
    ? "Konsultasi ini dicatat admin, jadi kodenya belum tentu ada di chat pelanggan."
    : "Ketik kode ini di kolom cari WhatsApp. Kalau tidak ketemu, berarti pelanggan belum menekan Kirim.";

// The code to look for in the admin's WhatsApp, and the buttons that open the chat. WhatsApp gives
// no phone number for a LID contact, so its chat can only be found by the code.
// canGreet: false once the consultation is final, when there is nothing left to ask.
function ChatActions({ consultation, canGreet }) {
  const { consultation_id: id, ref_code: code } = consultation;
  const hasNumber = consultation.id_kind !== "lid";
  // "open" or "greet" while that link is being made, else null
  const [opening, setOpening] = useState(null);
  const [message, setMessage] = useState(null);

  async function handleCopy() {
    try {
      // Missing on plain http other than localhost; that lands in the catch as well
      await navigator.clipboard.writeText(code);
      setMessage({
        tone: "success",
        text: `Kode ${code} disalin. Tempel di kolom cari WhatsApp.`,
      });
    } catch {
      setMessage({
        tone: "failed",
        text: "Kode tidak bisa disalin otomatis. Blok kodenya lalu salin sendiri.",
      });
    }
  }

  async function handleOpen(kind) {
    setOpening(kind);
    setMessage(null);
    try {
      await openChat(id, kind);
    } catch (error) {
      setMessage({
        tone: "failed",
        text: describeSaveError(error, { staleEdit: false }),
      });
    } finally {
      setOpening(null);
    }
  }

  return (
    <div className="flex flex-col gap-2.5">
      <div className="rounded-xl bg-field p-3.5 ring-1 ring-divider ring-inset">
        <p className="text-sm font-semibold text-heading">Cari di WA admin</p>
        <div className="mt-1 flex items-center justify-between gap-3">
          <span className="text-2xl font-extrabold tracking-widest text-heading select-all">
            {code}
          </span>
          {hasNumber && (
            <button
              type="button"
              onClick={handleCopy}
              className={`${SECONDARY_BUTTON_CLASS} gap-2`}
            >
              <CopyIcon />
              Salin kode
            </button>
          )}
        </div>
        <p className="mt-2 text-xs text-muted italic">
          {codeHint(consultation)}
        </p>
      </div>
      {hasNumber ? (
        <>
          <button
            type="button"
            disabled={opening !== null}
            onClick={() => handleOpen("open")}
            className={`${PRIMARY_BUTTON_CLASS} gap-2`}
          >
            <ChatIcon />
            {opening === "open" ? "Membuka…" : "Buka chat di WA"}
          </button>
          {canGreet && (
            <button
              type="button"
              disabled={opening !== null}
              onClick={() => handleOpen("greet")}
              className={`${SECONDARY_BUTTON_CLASS} gap-2`}
            >
              <PencilIcon />
              {opening === "greet" ? "Membuka…" : "Sapa pelanggan"}
            </button>
          )}
          {canGreet && (
            <p className="text-xs text-muted italic">
              Sapa pelanggan mengisi teks sapaan beserta kodenya. Pesannya baru
              terkirim setelah Anda menekan Kirim di WhatsApp.
            </p>
          )}
        </>
      ) : (
        <>
          <button
            type="button"
            onClick={handleCopy}
            className={`${PRIMARY_BUTTON_CLASS} gap-2`}
          >
            <SearchIcon />
            Cari kode
          </button>
          <p className="text-xs text-muted italic">
            WhatsApp tidak memberikan nomor HP pelanggan ini. Tombol di atas
            menyalin kodenya, supaya chat-nya bisa dicari di WhatsApp admin.
          </p>
        </>
      )}
      {message && (
        <p
          role={message.tone === "failed" ? "alert" : "status"}
          className={`text-sm ${
            message.tone === "failed" ? "text-danger-body" : "text-success-ink"
          }`}
        >
          {message.text}
        </p>
      )}
    </div>
  );
}

export default ChatActions;
