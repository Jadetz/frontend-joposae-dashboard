import StatusChip from "./StatusChip.jsx";

// Formats an ISO timestamp as Indonesian date and time, in the browser's time zone.
const formatDate = (iso) =>
  new Date(iso).toLocaleString("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  });

// selectedId: the row whose detail panel is open. onSelect(id) opens it; the name is the button,
// so the row can be reached with a keyboard.
function ConsultationTable({ consultations, selectedId, onSelect }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-line border-b-line-strong bg-card shadow-card">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-divider text-xs font-bold tracking-widest text-muted uppercase">
          <tr>
            <th className="px-5 py-3">ID</th>
            <th className="px-5 py-3">Nama</th>
            <th className="px-5 py-3">Layanan</th>
            <th className="px-5 py-3">Status</th>
            <th className="px-5 py-3">Dibuat</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-divider-soft">
          {consultations.map((consultation) => (
            <tr
              key={consultation.consultation_id}
              className={
                selectedId === consultation.consultation_id ? "bg-selected" : ""
              }
            >
              <td className="px-5 py-3 text-muted">
                #{consultation.consultation_id}
              </td>
              <td className="px-5 py-3">
                <button
                  type="button"
                  aria-pressed={selectedId === consultation.consultation_id}
                  onClick={() => onSelect(consultation.consultation_id)}
                  className="min-h-9 text-left font-semibold text-link underline-offset-2 hover:text-navy hover:underline"
                >
                  {consultation.display_name ?? "Tanpa nama"}
                </button>
              </td>
              <td className="px-5 py-3">
                {consultation.service_name ?? "Umum"}
              </td>
              <td className="px-5 py-3">
                <StatusChip status={consultation.consultation_status} />
              </td>
              <td className="px-5 py-3 text-muted">
                {formatDate(consultation.created_at)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default ConsultationTable;
