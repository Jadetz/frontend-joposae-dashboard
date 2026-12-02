// Sidebar menu in groups. An item with "to" opens a page; an item with "stage" has no page yet.
// ownerOnly groups are hidden from engineers. Display only: the backend enforces it in stage 4.
// badge: which number of GET /api/nav/badges the item shows, the words a screen reader says after
// it, and alert for the red style (something is broken, not just waiting).

export const NAV_GROUPS = [
  {
    label: "Admin",
    items: [
      { label: "Ringkasan", to: "/" },
      { label: "Percakapan", stage: 5 },
      {
        label: "Konsultasi",
        to: "/konsultasi",
        badge: {
          key: "consultations_waiting",
          label: "belum ada kabar",
          alert: false,
        },
      },
      { label: "Layanan", stage: 4 },
      { label: "FAQ", stage: 4 },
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
    items: [
      {
        label: "Kelola admin",
        stage: 4,
      },
    ],
  },
];
