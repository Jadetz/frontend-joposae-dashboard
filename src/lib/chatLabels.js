import { formatShortDate } from "./formatTime.js";

// Words the live chat shows for API values (MD/brief-tahap-5.md section 6). Display only.

export const MEDIA_NAMES = {
  image: "Foto",
  sticker: "Stiker",
  video: "Video",
  audio: "Audio",
  voice_note: "Pesan suara",
  document: "Dokumen",
};

export const UNSUPPORTED = "Jenis pesan tidak didukung";

// File size for a document link: "48 KB", "2,4 MB". null when the size is unknown.
export const formatBytes = (bytes) => {
  if (bytes === null || bytes === undefined) {
    return null;
  }
  const megabytes = bytes / (1024 * 1024);
  if (megabytes < 1) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${megabytes.toFixed(1).replace(".", ",")} MB`;
};

// Short line under a contact card: the text, or the kind of media with its caption
export const previewOf = (message) => {
  if (message === null) {
    return "Belum ada pesan tersimpan";
  }
  if (message.message_type === "text") {
    return message.body ?? "";
  }
  const name = MEDIA_NAMES[message.message_type];
  if (!name) {
    return UNSUPPORTED;
  }
  return message.body ? `${name} · ${message.body}` : name;
};

// The bracketed line a media message shows when there is no file to draw (task 49 draws stored
// files with MediaView).
// The size limit is a server setting the dashboard does not know, so no MB number is shown.
export const mediaNote = (message) => {
  const name = MEDIA_NAMES[message.message_type];
  const { media } = message;
  switch (media.status) {
    case "pending":
      return `[${name} · sedang diunduh]`;
    case "stored":
      return `[${name}]`;
    case "too_large":
      return `[${name} tidak disimpan · melebihi batas ukuran]`;
    case "over_quota":
      return `[${name} tidak disimpan · batas harian pelanggan]`;
    case "skipped_low_disk":
      return `[${name} tidak disimpan · disk hampir penuh]`;
    case "deleted":
      return `[${name} dihapus · ${media.deleted_by?.name ?? "admin"} · ${formatShortDate(media.deleted_at)}]`;
    default:
      return `[${name} gagal diunduh]`;
  }
};

export const isUnsupported = (message) =>
  message.message_type !== "text" && !MEDIA_NAMES[message.message_type];

// "aktif · lanjutan #44", "aktif · dialihkan", "selesai di bot", "dialihkan ke admin"
export const sessionLine = (session) => {
  if (session.status === "active") {
    if (session.handed_off) {
      return "aktif · dialihkan";
    }
    return session.resumed_from_id
      ? `aktif · lanjutan #${session.resumed_from_id}`
      : "aktif";
  }
  return session.status === "handed_off"
    ? "dialihkan ke admin"
    : "selesai di bot";
};

// Status badge of the open chat and of the session history (index.css status map)
const SESSION_CHIPS = {
  active: { label: "Aktif", tone: "success" },
  closed: { label: "Selesai di bot", tone: "bot" },
  handed_off: { label: "Dialihkan ke admin", tone: "info" },
};

// Label and tone for a session status from the API. Object.hasOwn, not SESSION_CHIPS[status]:
// a value like "constructor" would otherwise return the prototype's and skip the fallback.
// An unknown status shows its raw value (React prints it as text) in the soft neutral badge.
export const sessionChip = (status) =>
  Object.hasOwn(SESSION_CHIPS, status)
    ? SESSION_CHIPS[status]
    : { label: status, tone: null };

export const CLOSED_BY = {
  bot: "ditutup bot",
  sweeper: "ditutup penyapu",
};

// How a session began, for the line that opens it in the chat and in the detail panel
export const originText = (session) => {
  if (session.origin === "resumed") {
    return `lanjutan dari #${session.resumed_from_id}`;
  }
  if (session.origin === "returning") {
    return session.days_since_previous === null
      ? "balik lagi"
      : `balik lagi setelah ${session.days_since_previous} hari`;
  }
  return "chat pertama";
};
