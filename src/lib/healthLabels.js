// Display text for the Kesehatan page. The API sends codes; the words live here.

// One short title per stored error code (server src/lib/errorCatalog.js, store: true).
// A code missing here is shown as the code itself.
export const ERROR_TITLES = {
  "wa.send_failed": "Balasan bot gagal terkirim",
  "bot.reply_failed": "Bot gagal menyusun balasan",
  "wa.logged_out": "Nomor bot keluar dari perangkat tertaut",
  "wa.pairing_failed": "Kode pairing gagal diminta",
  "wa.reconnect_failed": "Bot gagal tersambung lagi",
  "bot.start_failed": "Bot berhenti saat mulai",
  "api.500": "Error tak tertangani di API",
  "auth.clock_skew": "Jam server tidak cocok dengan Google",
  "auth.google_unreachable": "Google tidak bisa dihubungi",
  "wa.disconnected": "Koneksi WA putus sebentar",
  "sweeper.failed": "Penyapu gagal menutup sesi",
  "heartbeat.failed": "Denyut bot gagal diperbarui",
  "db.pool_error": "Koneksi database terputus",
  "auth.invalid_token": "Token Google ditolak",
  "auth.email_unverified": "Login ditolak: email belum diverifikasi",
  "auth.domain_not_allowed": "Login ditolak: domain tidak diizinkan",
  "auth.not_registered": "Login ditolak: email belum terdaftar",
  "auth.account_mismatch": "Login ditolak: akun Google berbeda",
  "auth.access_revoked": "Login ditolak: akses sudah dicabut",
};

// Error level chip (index.css: critical -> danger, warning -> warning)
export const ERROR_LEVELS = {
  critical: {
    label: "Kritis",
    chipClass: "bg-danger-soft ring-danger-line text-danger-ink",
  },
  warning: {
    label: "Peringatan",
    chipClass: "bg-warning-soft ring-warning-line text-warning-ink",
  },
};

export const ERROR_SOURCES = {
  api: "API",
  bot: "Bot",
};

// Filter tabs over the error list. Each one keeps the rows whose field equals the value.
export const ERROR_FILTERS = [
  { label: "Semua", field: null, value: null },
  { label: "Kritis", field: "level", value: "critical" },
  { label: "Peringatan", field: "level", value: "warning" },
  { label: "Bot", field: "source", value: "bot" },
  { label: "API", field: "source", value: "api" },
];
