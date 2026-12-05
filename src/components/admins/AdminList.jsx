import { useState } from "react";
import { cancelInvitation, revokeAdmin } from "../../api/admins.js";
import {
  DANGER_BUTTON_CLASS,
  SECONDARY_BUTTON_CLASS,
} from "../../lib/formStyles.js";
import { formatDayClock } from "../../lib/formatTime.js";
import { describeSaveError } from "../../lib/saveErrors.js";

const ROLE_LABELS = { owner: "Owner", engineer: "Engineer" };
// Owner avatars and chips are amber, engineer ones blue (index.css: avatar-owner, info tone).
const ROLE_CHIP = {
  owner: "bg-warning-soft text-brand-ink ring-warning-line",
  engineer: "bg-info-soft text-info-ink ring-info-line",
};
const ROLE_AVATAR = {
  owner: "bg-avatar-owner text-brand-ink",
  engineer: "bg-info-soft text-info-ink",
};

// What can be done to one admin, decided here only for display; the server refuses the rest.
function rowAction(admin, myId, activeOwnerCount) {
  if (admin.id === myId) {
    return "self";
  }
  if (admin.never_logged_in) {
    return "cancel";
  }
  if (admin.role === "owner" && activeOwnerCount <= 1) {
    return "last-owner";
  }
  return "revoke";
}

function AdminRow({ admin, action, onDone }) {
  const [confirming, setConfirming] = useState(false);
  const [save, setSave] = useState({ state: "idle" });
  const label = admin.name ?? admin.email;

  function run(request) {
    setSave({ state: "saving" });
    request
      .then(() => onDone())
      .catch((error) =>
        setSave({
          state: "failed",
          message: describeSaveError(error, { staleEdit: false }),
        }),
      );
  }

  let lastLine = `Terakhir masuk ${admin.last_login_at ? formatDayClock(admin.last_login_at) : "—"} WIB · ${admin.active_session_count} sesi aktif`;
  if (admin.never_logged_in) {
    lastLine = `Ditambahkan ${formatDayClock(admin.created_at)} WIB oleh ${admin.created_by?.name ?? "database"}`;
  }

  return (
    <li
      className={`flex flex-wrap items-center gap-x-4 gap-y-3 px-5 py-4 ${
        admin.never_logged_in ? "bg-row-muted" : ""
      }`}
    >
      {admin.never_logged_in ? (
        <span
          aria-hidden="true"
          className="flex size-11 shrink-0 items-center justify-center rounded-full border border-dashed border-line-dashed text-muted"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            className="size-5"
          >
            <rect x="4" y="6" width="16" height="12" rx="2" />
            <path d="M4.5 7l7.5 6 7.5-6" />
          </svg>
        </span>
      ) : (
        <span
          aria-hidden="true"
          className={`flex size-11 shrink-0 items-center justify-center rounded-full text-base font-extrabold ${ROLE_AVATAR[admin.role]}`}
        >
          {label.charAt(0).toUpperCase()}
        </span>
      )}

      <div className="min-w-0 flex-1 basis-56">
        <p className="flex flex-wrap items-center gap-2">
          <span className="font-bold break-all text-heading">{label}</span>
          <span
            className={`rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ring-inset ${ROLE_CHIP[admin.role]}`}
          >
            {ROLE_LABELS[admin.role] ?? admin.role}
          </span>
        </p>
        {admin.name && (
          <p className="text-sm break-all text-secondary">{admin.email}</p>
        )}
        {admin.never_logged_in && (
          <p className="flex items-center gap-1.5 text-sm font-semibold text-brand-ink">
            <span aria-hidden="true" className="size-2 rounded-full bg-brand" />
            Belum pernah masuk
          </p>
        )}
        <p className="text-sm text-muted">{lastLine}</p>
      </div>

      <div className="flex flex-col items-end gap-2">
        {action === "self" && (
          <span className="text-sm text-muted">Akun Anda</span>
        )}
        {action === "last-owner" && (
          <span className="text-sm text-muted">
            Owner terakhir tidak bisa dicabut
          </span>
        )}
        {action === "cancel" && (
          <button
            type="button"
            disabled={save.state === "saving"}
            onClick={() => run(cancelInvitation(admin.id))}
            className={SECONDARY_BUTTON_CLASS}
          >
            {save.state === "saving" ? "Membatalkan…" : "Batalkan"}
          </button>
        )}
        {action === "revoke" &&
          (confirming ? (
            <div className="flex flex-col items-end gap-2">
              <p className="max-w-64 text-right text-sm text-secondary">
                Cabut akses {label}? Semua sesinya langsung berakhir.
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={save.state === "saving"}
                  onClick={() => run(revokeAdmin(admin.id))}
                  className={DANGER_BUTTON_CLASS}
                >
                  {save.state === "saving" ? "Mencabut…" : "Ya, cabut"}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirming(false)}
                  className={SECONDARY_BUTTON_CLASS}
                >
                  Batal
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirming(true)}
              className={DANGER_BUTTON_CLASS}
            >
              Cabut akses
            </button>
          ))}
        {save.state === "failed" && (
          <p
            role="alert"
            className="max-w-64 text-right text-sm text-danger-body"
          >
            {save.message}
          </p>
        )}
      </div>
    </li>
  );
}

// "Daftar admin" card (kelola-admin.png, left). myId: the signed-in owner.
function AdminList({ admins, myId, onChanged }) {
  // An invited owner who never signed in cannot rescue the dashboard, so only owners who
  // have signed in count toward "the last owner".
  const activeOwnerCount = admins.filter(
    (admin) => admin.role === "owner" && !admin.never_logged_in,
  ).length;
  return (
    <ul className="divide-y divide-divider">
      {admins.map((admin) => (
        <AdminRow
          key={admin.id}
          admin={admin}
          action={rowAction(admin, myId, activeOwnerCount)}
          onDone={onChanged}
        />
      ))}
    </ul>
  );
}

export default AdminList;
