// Class strings shared by the stage-4 forms (Layanan, FAQ, Kelola admin), so the four forms
// cannot drift apart. Button rules come from the comment at the top of src/index.css.

export const LABEL_CLASS = "text-sm font-semibold text-heading";

export const FIELD_CLASS =
  "w-full rounded-xl border border-line-field bg-field px-3.5 py-2.5 text-sm text-body placeholder:text-faint disabled:cursor-not-allowed disabled:text-muted";

export const PRIMARY_BUTTON_CLASS =
  "inline-flex min-h-11 items-center justify-center rounded-xl bg-brand px-5 text-sm font-semibold text-navy hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-55 disabled:hover:bg-brand";

export const SECONDARY_BUTTON_CLASS =
  "inline-flex min-h-11 items-center justify-center rounded-xl border border-line-strong bg-white px-4 text-sm font-semibold text-navy hover:bg-sunken disabled:cursor-not-allowed disabled:opacity-55 disabled:hover:bg-white";

export const DANGER_BUTTON_CLASS =
  "inline-flex min-h-11 items-center justify-center rounded-xl border border-danger-btn-line bg-white px-4 text-sm font-semibold text-danger-btn-ink hover:bg-danger-soft disabled:cursor-not-allowed disabled:opacity-55 disabled:hover:bg-white";

// Checkbox: green box, white tick (the browser picks white for the tick on this green).
export const CHECKBOX_CLASS = "size-4.5 accent-badge-success";

// Radio: green dot, white ring, green outline. Drawn by hand because accent-color cannot set the
// ring: the outline keeps the white ring visible on white and on the light amber selected card.
// High-contrast mode drops backgrounds, so there the browser's own radio comes back.
export const RADIO_CLASS =
  "size-5 shrink-0 cursor-pointer appearance-none rounded-full border-2 border-faint bg-white checked:border-badge-success checked:bg-badge-success checked:inset-ring-3 checked:inset-ring-white forced-colors:appearance-auto";

// Small square button for moving a row up or down
export const ICON_BUTTON_CLASS =
  "flex size-8 items-center justify-center rounded-lg border border-line-strong bg-white text-navy hover:bg-sunken disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white";
