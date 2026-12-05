const STALE_TEXT =
  "Data ini sudah diubah admin lain sejak Anda membukanya. Daftar sudah dimuat ulang; periksa lalu ulangi perubahan Anda.";

// One sentence for a failed save, shown next to the button that tried.
// staleEdit: true where a 409 means "someone else saved first" (edits with expected_updated_at,
// status changes). The page then reloads, so the admin sees the other version. On Kelola admin a
// 409 is a rule instead (email already listed, last owner), and the server's own sentence says which.
export function describeSaveError(error, { staleEdit = true } = {}) {
  if (error.code === "api.conflict" && staleEdit) {
    return STALE_TEXT;
  }
  const reference = error.refCode ? ` Kode ${error.refCode}.` : "";
  return `${error.message ?? "Gagal menyimpan."}${reference}`;
}

// A 409 on an edit means the list on screen is stale and must be loaded again.
export const isConflict = (error) => error.code === "api.conflict";
