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
