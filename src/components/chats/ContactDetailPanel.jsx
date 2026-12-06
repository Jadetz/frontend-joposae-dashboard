import { CONSULTATION_STATUSES } from "../../lib/consultationStatus.js";
import { originText, SESSION_CHIPS } from "../../lib/chatLabels.js";
import { formatClock, formatDayClock } from "../../lib/formatTime.js";

// Right column (or the sheet below 1280 px): the running session, the session history, and the
// consultations. The history cannot be clicked yet (tahap 7) and "Buat konsultasi manual"
// comes in tahap 8 (brief tahap 5, Ditunda).
function Field({ label, children }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="text-sm font-bold text-heading">{children}</dd>
    </div>
  );
}

function ActiveSession({ active, session }) {
  const handedOff = active.close_label === "handed_off";
  return (
    <section className="flex flex-col gap-3">
      <h3 className="flex justify-between text-base font-extrabold text-heading">
        Sesi berjalan <span>#{active.id}</span>
      </h3>
      <dl className="flex flex-col gap-2.5">
        {session && <Field label="Asal">{originText(session)}</Field>}
        {session && (
          <Field label="Mulai">{formatDayClock(session.started_at)}</Field>
        )}
        <Field label="Pesan terakhir pelanggan">
          {formatClock(active.last_customer_message_at)}
        </Field>
        <Field label="Tutup otomatis">
          {active.auto_close_at
            ? `Setelah ${formatClock(active.auto_close_at)} kalau diam`
            : "Belum diketahui (bot belum pernah jalan)"}
        </Field>
      </dl>
      <p className="rounded-xl bg-sunken p-3 text-sm text-secondary inset-shadow-sunken">
        Kalau nanti ditutup, labelnya{" "}
        <strong>{handedOff ? "dialihkan ke admin" : "selesai di bot"}</strong>,
        karena{" "}
        {handedOff
          ? "link konsultasi sudah terkirim"
          : "belum ada link konsultasi"}
        .
      </p>
    </section>
  );
}

function ContactDetailPanel({ detail }) {
  if (detail === null) {
    return <p className="text-sm text-muted">Memuat detail…</p>;
  }
  const { sessions, active_session: active } = detail;
  const consultations = sessions.flatMap((session) =>
    session.consultations.map((consultation) => ({
      ...consultation,
      sessionId: session.id,
    })),
  );

  return (
    <div className="flex flex-col gap-5">
      {active ? (
        <ActiveSession
          active={active}
          session={sessions.find((session) => session.id === active.id)}
        />
      ) : (
        <p className="rounded-xl bg-sunken p-3 text-sm text-secondary inset-shadow-sunken">
          Tidak ada sesi berjalan.
        </p>
      )}

      <section className="flex flex-col gap-2 border-t border-divider pt-4">
        <h3 className="text-base font-extrabold text-heading">Riwayat sesi</h3>
        <p className="text-xs text-muted">
          {sessions.length} sesi terakhir. Klik untuk fokus ke satu sesi
          menyusul di tahap 7.
        </p>
        <ul className="flex flex-col divide-y divide-divider">
          {sessions.map((session) => {
            const chip = SESSION_CHIPS[session.status];
            return (
              <li key={session.id} className="flex flex-col gap-1 py-2.5">
                <span className="text-sm">
                  <strong className="text-heading">#{session.id}</strong>{" "}
                  <span className="text-secondary">{originText(session)}</span>
                </span>
                <span className="text-xs text-muted">
                  {formatDayClock(session.started_at)}
                </span>
                <span
                  className={`self-start rounded-full px-2 py-px text-xs font-bold ring-1 ring-inset ${chip.tone}`}
                >
                  {chip.label}
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="flex flex-col gap-2 border-t border-divider pt-4">
        <h3 className="text-base font-extrabold text-heading">
          Konsultasi terkait
        </h3>
        {consultations.length === 0 ? (
          <p className="text-sm text-muted">Belum ada konsultasi.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {consultations.map((consultation) => {
              const status = CONSULTATION_STATUSES[consultation.status];
              return (
                <li
                  key={consultation.id}
                  className="flex flex-col gap-1 text-sm"
                >
                  <span className="font-bold text-heading">
                    #{consultation.id} ·{" "}
                    {consultation.service_name ?? "Konsultasi umum"}
                  </span>
                  <span className="flex flex-wrap items-center gap-1.5 text-xs text-muted">
                    <span
                      className={`rounded-full px-2 py-px font-bold ring-1 ring-inset ${status?.chipClass ?? ""}`}
                    >
                      {status?.label ?? consultation.status}
                    </span>
                    sesi #{consultation.sessionId} ·{" "}
                    {formatDayClock(consultation.created_at)}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}

export default ContactDetailPanel;
