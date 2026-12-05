import { useState } from "react";
import { inviteAdmin } from "../../api/admins.js";
import {
  FIELD_CLASS,
  LABEL_CLASS,
  PRIMARY_BUTTON_CLASS,
} from "../../lib/formStyles.js";
import { describeSaveError } from "../../lib/saveErrors.js";

const ROLE_OPTIONS = [
  { value: "owner", title: "Owner", hint: "Semua fitur, plus kelola admin" },
  {
    value: "engineer",
    title: "Engineer",
    hint: "Semua fitur, kecuali kelola admin",
  },
];

// "Undang admin" (kelola-admin.png, right). No invitation email is sent: the owner tells the
// person to sign in with that Google account. onInvited() lets the page reload the list.
function InviteAdminForm({ onInvited }) {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("engineer");
  const [save, setSave] = useState({ state: "idle" });

  function handleSubmit(event) {
    event.preventDefault();
    const address = email.trim().toLowerCase();
    if (address === "" || save.state === "saving") {
      return;
    }
    setSave({ state: "saving" });
    inviteAdmin(address, role)
      .then(() => {
        setEmail("");
        setRole("engineer");
        setSave({
          state: "done",
          message: `${address} ditambahkan. Kabari orangnya untuk masuk dengan akun Google itu.`,
        });
        onInvited();
      })
      .catch((error) =>
        setSave({
          state: "failed",
          message: describeSaveError(error, { staleEdit: false }),
        }),
      );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1.5">
        <span className={LABEL_CLASS}>Email akun Google</span>
        <input
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
          autoComplete="off"
          placeholder="nama@gmail.com"
          className={FIELD_CLASS}
        />
      </label>

      <fieldset className="flex flex-col gap-2">
        <legend className={`${LABEL_CLASS} mb-1.5`}>Peran</legend>
        {ROLE_OPTIONS.map((option) => (
          <label
            key={option.value}
            className={`flex cursor-pointer items-start gap-3 rounded-xl border px-3.5 py-3 ${
              role === option.value
                ? "border-selected-line bg-selected"
                : "border-line-field bg-white"
            }`}
          >
            <input
              type="radio"
              name="admin-role"
              value={option.value}
              checked={role === option.value}
              onChange={() => setRole(option.value)}
              className="mt-0.5 size-4.5 accent-brand-edge"
            />
            <span>
              <span className="block text-sm font-semibold text-heading">
                {option.title}
              </span>
              <span className="block text-sm text-muted">{option.hint}</span>
            </span>
          </label>
        ))}
      </fieldset>

      {save.state === "done" && (
        <p role="status" className="text-sm font-semibold text-success-ink">
          {save.message}
        </p>
      )}
      {save.state === "failed" && (
        <p role="alert" className="text-sm text-danger-body">
          {save.message}
        </p>
      )}
      <button
        type="submit"
        disabled={email.trim() === "" || save.state === "saving"}
        className={PRIMARY_BUTTON_CLASS}
      >
        {save.state === "saving" ? "Menambahkan…" : "Tambahkan ke daftar"}
      </button>
      <p className="text-sm text-muted">
        Tidak ada email undangan yang dikirim. Kabari orangnya untuk masuk
        dengan akun Google tersebut.
      </p>
    </form>
  );
}

export default InviteAdminForm;
