// Words for the content history (content_revisions): what kind of change, and which field.
// Values come from the server; anything unknown is shown as it is rather than hidden.

export const CHANGE_LABELS = {
  create: "Ditambah",
  edit: "Diubah",
  deactivate: "Dinonaktifkan",
  activate: "Diaktifkan",
  reorder: "Urutan diubah",
};

// Field names as the admin knows them from the forms
export const FIELD_LABELS = {
  question: "pertanyaan",
  answer: "jawaban",
  service_id: "layanan",
  name: "nama",
  summary: "ringkasan",
  description: "deskripsi",
  is_active: "status aktif",
  sort_order: "urutan",
  service_key: "kode layanan",
};

// Fields whose old and new text is worth a word-by-word Sebelum/Sesudah box
export const TEXT_FIELDS = [
  "question",
  "answer",
  "name",
  "summary",
  "description",
];

// "Diubah jawaban", "Diubah pertanyaan, jawaban", "Ditambah"
export function describeChange(changeType, fields = []) {
  const label = CHANGE_LABELS[changeType] ?? changeType;
  if (changeType !== "edit" || fields.length === 0) {
    return label;
  }
  const names = fields.map((field) => FIELD_LABELS[field] ?? field);
  return `${label} ${names.join(", ")}`;
}
