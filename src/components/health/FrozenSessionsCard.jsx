import { formatClock } from "../../lib/formatTime.js";
import { screenName } from "../../lib/screenNames.js";
import Card from "../Card.jsx";
import SectionBody from "../SectionBody.jsx";
import SkeletonLines from "../SkeletonLines.jsx";

// The card shows the quietest sessions first; the rest are only counted.
const VISIBLE_ROWS = 5;

// Sessions still active past the frozen limit, from GET /api/health/frozen-sessions.
// The ID stays plain text until live chat exists in stage 5 (brief, "Klik angka ke sesi").
// No phone number: the endpoint does not send one.
// Below 640 px the ID and the last message time move under the name, so Diam stays in view.
function FrozenTable({ data }) {
  if (data.limit_minutes === null) {
    return (
      <p className="rounded-lg bg-sunken p-4 text-sm text-muted inset-shadow-sunken">
        Batas sesi beku belum diketahui, karena bot belum menulis pengaturan
        timeout dan penyapu.
      </p>
    );
  }
  if (data.sessions.length === 0) {
    return (
      <p className="rounded-lg bg-sunken p-4 text-sm text-muted inset-shadow-sunken">
        Tidak ada sesi beku. Semua sesi yang diam sudah ditutup penyapu.
      </p>
    );
  }
  const visible = data.sessions.slice(0, VISIBLE_ROWS);
  const hidden = data.sessions.length - visible.length;
  return (
    <>
      <div className="-mx-5 border-y border-line">
        <table className="w-full text-left text-sm">
          <thead className="bg-sunken text-muted">
            <tr>
              <th className="hidden px-5 py-2.5 font-medium sm:table-cell">
                ID
              </th>
              <th className="px-5 py-2.5 font-medium">Pelanggan</th>
              <th className="hidden px-5 py-2.5 font-medium whitespace-nowrap sm:table-cell">
                Pesan terakhir
              </th>
              <th className="px-5 py-2.5 font-medium">Diam</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-divider-soft">
            {visible.map((session) => (
              <tr key={session.conversation_id}>
                <td className="hidden px-5 py-3 text-muted sm:table-cell">
                  #{session.conversation_id}
                </td>
                <td className="px-5 py-3">
                  <span className="block font-semibold text-heading">
                    {session.display_name ?? "Tanpa nama"}
                  </span>
                  <span className="text-xs text-muted">
                    <span className="sm:hidden">
                      #{session.conversation_id} ·{" "}
                    </span>
                    {screenName(session.current_state)}
                  </span>
                  <span className="block text-xs text-muted sm:hidden">
                    Pesan terakhir {formatClock(session.last_activity_at)} WIB
                  </span>
                </td>
                <td className="hidden px-5 py-3 whitespace-nowrap sm:table-cell">
                  {formatClock(session.last_activity_at)} WIB
                </td>
                <td className="px-5 py-3 font-semibold whitespace-nowrap text-warning-ink">
                  {session.idle_minutes} menit
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="pt-3 text-sm text-muted">
        {hidden > 0 && `Masih ada ${hidden} sesi lainnya. `}
        Penyapu menutupnya otomatis selama bot menyala.
      </p>
    </>
  );
}

function FrozenSessionsCard({ section }) {
  const limit = section.data?.limit_minutes;
  return (
    <Card
      title="Sesi beku"
      subtitle={
        limit
          ? `Sesi yang masih aktif, padahal pesan terakhirnya lebih dari ${limit} menit lalu`
          : "Sesi yang masih aktif, padahal sudah lewat batas waktunya"
      }
    >
      <SectionBody
        section={section}
        title="Sesi beku"
        skeleton={<SkeletonLines count={5} />}
      >
        {(data) => <FrozenTable data={data} />}
      </SectionBody>
    </Card>
  );
}

export default FrozenSessionsCard;
