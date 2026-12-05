// Display label and tone classes for each consultation_status value, in workflow order.
// Tones come from the status map in src/index.css.
// tabLabel is the filter tab name; it differs from the chip label only for link_generated (PRD rev 71).
export const CONSULTATION_STATUSES = {
  link_generated: {
    label: "Link terkirim",
    tabLabel: "Belum ada kabar",
    chipClass: "bg-info-soft ring-info-line text-info-ink",
  },
  pending: {
    label: "Sedang ditangani",
    tabLabel: "Sedang ditangani",
    chipClass: "bg-info-strong-soft ring-info-strong-line text-info-strong-ink",
  },
  closed: {
    label: "Selesai",
    tabLabel: "Selesai",
    chipClass: "bg-success-soft ring-success-line text-success-ink",
  },
  cancelled: {
    label: "Batal",
    tabLabel: "Batal",
    chipClass: "bg-neutral-soft ring-neutral-line text-neutral-ink",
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
