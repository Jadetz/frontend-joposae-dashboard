import {
  AdminsIcon,
  CalendarIcon,
  ChatIcon,
  ConsultationIcon,
  FaqIcon,
  HealthIcon,
  ServicesIcon,
} from "../components/icons.jsx";

// Sidebar menu in groups. An item with "to" opens a page; an item with "stage" has no page yet.
// ownerOnly groups are hidden from engineers. Display only: the server checks the role (requireOwner).
// badge: which number of GET /api/nav/badges the item shows, and the words a screen reader says
// after it. live: the green "N aktif" style of Percakapan (customers talking to the bot right now,
// kontrak tahap 5 section 7) instead of the red CountBadge.

export const NAV_GROUPS = [
  {
    label: "Admin",
    items: [
      { label: "Ringkasan", to: "/", icon: CalendarIcon },
      {
        label: "Percakapan",
        to: "/percakapan",
        icon: ChatIcon,
        badge: {
          key: "active_conversations",
          label: "pelanggan lagi aktif",
          live: true,
        },
      },
      {
        label: "Konsultasi",
        to: "/konsultasi",
        icon: ConsultationIcon,
        badge: {
          key: "consultations_waiting",
          label: "belum ada kabar",
        },
      },
      {
        label: "Layanan",
        to: "/layanan",
        icon: ServicesIcon,
        badge: { key: "service_new", label: "perubahan baru" },
      },
      {
        label: "FAQ",
        to: "/faq",
        icon: FaqIcon,
        badge: { key: "faq_new", label: "perubahan baru" },
      },
    ],
  },
  {
    label: "Engineer",
    items: [
      {
        label: "Kesehatan sistem",
        to: "/kesehatan",
        icon: HealthIcon,
        badge: {
          key: "critical_unresolved",
          label: "error kritis belum dicek",
        },
      },
    ],
  },
  {
    label: "Pengaturan",
    ownerOnly: true,
    items: [{ label: "Kelola admin", to: "/kelola-admin", icon: AdminsIcon }],
  },
];
