// Sidebar menu in groups. An item with "to" opens a page; an item with "stage" has no page yet.
// ownerOnly groups are hidden from engineers. Display only: the server checks the role (requireOwner).
// badge: which number of GET /api/nav/badges the item shows, the words a screen reader says after
// it, and alert for the red style (something is broken, not just waiting). live: the green
// "N aktif" style of Percakapan (customers talking to the bot right now, kontrak tahap 5 section 7).

export const NAV_GROUPS = [
  {
    label: "Admin",
    items: [
      { label: "Ringkasan", to: "/" },
      {
        label: "Percakapan",
        to: "/percakapan",
        badge: {
          key: "active_conversations",
          label: "pelanggan lagi aktif",
          alert: false,
          live: true,
        },
      },
      {
        label: "Konsultasi",
        to: "/konsultasi",
        badge: {
          key: "consultations_waiting",
          label: "belum ada kabar",
          alert: false,
        },
      },
      {
        label: "Layanan",
        to: "/layanan",
        badge: { key: "service_new", label: "perubahan baru", alert: false },
      },
      {
        label: "FAQ",
        to: "/faq",
        badge: { key: "faq_new", label: "perubahan baru", alert: false },
      },
    ],
  },
  {
    label: "Engineer",
    items: [
      {
        label: "Kesehatan sistem",
        to: "/kesehatan",
        badge: {
          key: "critical_unresolved",
          label: "error kritis belum dicek",
          alert: true,
        },
      },
    ],
  },
  {
    label: "Pengaturan",
    ownerOnly: true,
    items: [{ label: "Kelola admin", to: "/kelola-admin" }],
  },
];
