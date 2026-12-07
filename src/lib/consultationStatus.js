// Display label and badge tone for each consultation_status value, in workflow order.
// Tones come from the status map in src/index.css; Badge.jsx turns a tone into classes.
// tabLabel is the filter tab name; it differs from the chip label only for link_generated (PRD rev 71).
export const CONSULTATION_STATUSES = {
  link_generated: {
    label: "Link terkirim",
    tabLabel: "Belum ada kabar",
    tone: "info",
  },
  pending: {
    label: "Sedang ditangani",
    tabLabel: "Sedang ditangani",
    tone: "progress",
  },
  closed: {
    label: "Selesai",
    tabLabel: "Selesai",
    tone: "success",
  },
  cancelled: {
    label: "Batal",
    tabLabel: "Batal",
    tone: "danger",
  },
};

// Where an admin may move a consultation (PRD Konsultasi, MD/kontrak-api-tahap-4.md section 5).
// Selesai and Batal are final. link_generated is written by the bot only, never offered here.
// The server checks the same rule; this list only decides which buttons appear.
export const NEXT_STATUSES = {
  link_generated: ["pending", "closed", "cancelled"],
  pending: ["closed", "cancelled"],
  closed: [],
  cancelled: [],
};

// Why a consultation was cancelled. Batal must carry one of these.
export const CANCEL_REASONS = {
  no_message: "Tidak ada pesan dari pelanggan",
  customer_cancelled: "Pelanggan batal",
  duplicate: "Dobel dengan konsultasi lain",
};

// How long a Link terkirim has waited for news; the server decides which one applies.
export const ATTENTION_LEVELS = {
  check: { label: "Perlu dicek", tone: "warning" },
  late: { label: "Terlambat", tone: "danger" },
};

// Who created a consultation. label: filter and chip; phrase: inside a line of text.
export const CONSULTATION_SOURCES = {
  bot: { label: "Bot", phrase: "dari bot" },
  admin: { label: "Admin", phrase: "dicatat admin" },
};

// "dari bot" or "dicatat admin"; the raw value when the server sends one not known here yet.
export const sourcePhrase = (source) =>
  Object.hasOwn(CONSULTATION_SOURCES, source)
    ? CONSULTATION_SOURCES[source].phrase
    : source;
