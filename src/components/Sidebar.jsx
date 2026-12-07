import { NavLink } from "react-router";
import { useAuth } from "../auth/AuthContext.js";
import { NAV_GROUPS } from "../lib/navigation.js";
import BrandMark from "./BrandMark.jsx";
import CountBadge from "./CountBadge.jsx";
import { LogoutIcon } from "./icons.jsx";

// Label under the admin's name on the user card.
const ROLE_LABELS = {
  owner: "Owner",
  engineer: "Engineer",
};

// The number on a menu row. Hidden at 0, and while the numbers are unknown (badges is null).
function NavBadge({ badge, count }) {
  if (!count) {
    return null;
  }
  // Percakapan: a green dot with "2 aktif" instead of a round number (percakapan-live.png)
  if (badge.live) {
    return (
      <span className="ml-auto inline-flex items-center gap-1.5 text-xs font-bold text-success-ink">
        <span
          aria-hidden="true"
          className="size-1.75 rounded-full bg-dot-live"
        />
        <span aria-hidden="true">{count} aktif</span>
        <span className="sr-only">
          {count} {badge.label}
        </span>
      </span>
    );
  }
  return (
    <span className="ml-auto flex">
      <CountBadge count={count} label={badge.label} />
    </span>
  );
}

// One menu row: a link when the page exists, a dimmed row with its stage when it does not.
// touch: the phone menu, with taller rows, larger text, and a hover color.
// badges: the numbers from GET /api/nav/badges, or null while they are unknown.
function NavItem({ item, touch, onNavigate, badges }) {
  const size = touch ? "min-h-12 px-3.5 text-base" : "min-h-11 px-3 text-sm";
  const hover = touch ? "hover:bg-white/35" : "";
  if (!item.to) {
    return (
      <span
        aria-disabled="true"
        className={`flex cursor-not-allowed flex-col justify-center rounded-xl py-1.5 text-on-brand-muted ${size}`}
      >
        <span className="font-medium">{item.label}</span>
        <span className="text-xs">Menyusul di tahap {item.stage}</span>
      </span>
    );
  }
  const ItemIcon = item.icon;
  return (
    <NavLink
      to={item.to}
      onClick={onNavigate}
      className={({ isActive }) =>
        `flex items-center gap-2.5 rounded-xl ${size} ${
          isActive
            ? "bg-white font-bold text-navy"
            : `font-medium text-on-brand ${hover}`
        }`
      }
    >
      <ItemIcon className="size-5" />
      {item.label}
      {item.badge && (
        <NavBadge badge={item.badge} count={badges?.[item.badge.key]} />
      )}
    </NavLink>
  );
}

// Menu groups, shared by the desktop sidebar and the phone menu.
export function SidebarMenu({ touch, onNavigate, badges }) {
  const { admin } = useAuth();
  const isOwner = admin.role === "owner";
  const groups = NAV_GROUPS.filter((group) => isOwner || !group.ownerOnly);
  return (
    <nav aria-label="Menu" className="flex flex-col gap-5.5">
      {groups.map((group) => (
        <div key={group.label} className="flex flex-col gap-1.5">
          <span className="px-3 text-xs font-bold tracking-widest text-on-brand-muted uppercase">
            {group.label}
          </span>
          <ul className="flex flex-col gap-0.75">
            {group.items.map((item) => (
              <li key={item.label}>
                <NavItem
                  item={item}
                  touch={touch}
                  onNavigate={onNavigate}
                  badges={badges}
                />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

// The signed-in admin and logout in one white card, shared by the desktop sidebar and the phone menu.
export function UserCard() {
  const { admin, logout } = useAuth();
  // Google does not always send a name, so the email is the fallback.
  const displayName = admin.name ?? admin.email;
  return (
    <div className="mt-auto flex flex-col gap-3 rounded-2xl bg-white p-3 shadow-card">
      <div className="flex items-center gap-2.5">
        <span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand text-base font-extrabold text-navy"
        >
          {displayName.charAt(0).toUpperCase()}
        </span>
        <div className="flex min-w-0 flex-col gap-px">
          <span className="truncate text-sm font-bold text-heading">
            {displayName}
          </span>
          <span className="text-xs text-muted">{ROLE_LABELS[admin.role]}</span>
        </div>
      </div>
      <button
        type="button"
        onClick={logout}
        className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-logout px-4 text-sm font-semibold text-white hover:bg-logout-hover"
      >
        <LogoutIcon />
        Keluar
      </button>
    </div>
  );
}

// Amber column of every signed-in page from 1024 px up. Narrower screens use MobileTopBar and MobileMenu.
function Sidebar({ badges }) {
  return (
    <aside
      aria-label="Navigasi"
      className="sticky top-0 hidden h-dvh min-w-0 grow basis-60 flex-col gap-7 overflow-y-auto bg-brand-gradient px-3.5 py-6 text-navy lg:flex"
    >
      <div className="px-2">
        <BrandMark compact />
      </div>
      <SidebarMenu badges={badges} />
      <UserCard />
    </aside>
  );
}

export default Sidebar;
