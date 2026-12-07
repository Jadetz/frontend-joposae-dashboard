import { useState } from "react";
import { Link } from "react-router";
import { useLoadingIndicator } from "../../hooks/useLoadingIndicator.js";
import { originText, sessionChip } from "../../lib/chatLabels.js";
import { SECONDARY_BUTTON_CLASS } from "../../lib/formStyles.js";
import { formatClock, formatDayClock } from "../../lib/formatTime.js";
import Badge from "../Badge.jsx";
import Card from "../Card.jsx";
import SkeletonLines from "../SkeletonLines.jsx";
import StatusChip from "../StatusChip.jsx";
import { PlusIcon } from "../icons.jsx";
import NewConsultationDialog from "./NewConsultationDialog.jsx";

// The cards under the contact list and the chat (Ja's layout C, 2026-12-06): the running session
// and the consultations stacked under the contact column, the session history under the chat
// column. The history cannot be clicked yet (tahap 7).

// Long lists start with this many rows; the rest opens on request
const PREVIEW_COUNT = 4;

// The first PREVIEW_COUNT items, and a button that shows or hides the rest.
// unit: what the hidden rows are called in the button ("sesi", "konsultasi").
function FoldedList({ items, unit, renderItem }) {
  const [showAll, setShowAll] = useState(false);
  const shown = showAll ? items : items.slice(0, PREVIEW_COUNT);
  const hidden = items.length - PREVIEW_COUNT;
  return (
    <>
      <ul className="flex flex-col gap-2.5">{shown.map(renderItem)}</ul>
      {hidden > 0 && (
        <button
          type="button"
          aria-expanded={showAll}
          onClick={() => setShowAll((current) => !current)}
          className="mt-3 inline-flex min-h-10 w-full items-center justify-center rounded-xl border border-line-strong bg-white px-4 text-sm font-semibold text-navy hover:bg-sunken"
        >
          {showAll
            ? "Tampilkan lebih sedikit"
            : `Lihat selengkapnya (${hidden} ${unit} lagi)`}
        </button>
      )}
    </>
  );
}

function Field({ label, children }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="text-sm font-bold text-heading">{children}</dd>
    </div>
  );
}

function ActiveSessionCard({ active, session }) {
  if (active === null) {
    return (
      <Card title="Sesi berjalan">
        <p className="text-sm text-muted italic">
          Pelanggan ini sedang tidak punya sesi yang berjalan dengan bot.
        </p>
      </Card>
    );
  }
  const handedOff = active.close_label === "handed_off";
  return (
    <Card
      title="Sesi berjalan"
      action={<span className="text-base font-extrabold">#{active.id}</span>}
    >
      <dl className="flex flex-col gap-3">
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
            : "Belum diketahui, bot belum pernah jalan"}
        </Field>
      </dl>
      <p className="mt-4 rounded-xl bg-sunken p-3 text-sm text-secondary italic inset-shadow-sunken">
        Kalau nanti ditutup, labelnya{" "}
        <strong>{handedOff ? "dialihkan ke admin" : "selesai di bot"}</strong>,
        karena{" "}
        {handedOff
          ? "link konsultasi sudah terkirim"
          : "belum ada link konsultasi"}
        .
      </p>
    </Card>
  );
}

function HistoryCard({ sessions }) {
  return (
    <Card title="Riwayat sesi" subtitle="Sesi terbaru ada di paling atas.">
      <FoldedList
        items={sessions}
        unit="sesi"
        renderItem={(session) => {
          const chip = sessionChip(session.status);
          return (
            <li
              key={session.id}
              className="flex flex-col gap-1.5 rounded-xl bg-field px-4 py-3.5 ring-1 ring-divider ring-inset"
            >
              <span className="text-sm">
                <strong className="text-heading">#{session.id}</strong>{" "}
                <span className="text-secondary">{originText(session)}</span>
              </span>
              <span className="text-xs text-muted">
                {formatDayClock(session.started_at)}
              </span>
              <Badge tone={chip.tone}>{chip.label}</Badge>
            </li>
          );
        }}
      />
    </Card>
  );
}

function ConsultationsCard({ sessions, onCreated }) {
  const [dialogOpen, setDialogOpen] = useState(false);
  // The consultation just added, for the line that says so
  const [created, setCreated] = useState(null);
  // Newest first, like the history: sessions come newest first, consultations inside by id
  const consultations = sessions
    .flatMap((session) =>
      session.consultations.map((consultation) => ({
        ...consultation,
        sessionId: session.id,
      })),
    )
    .sort((a, b) => b.id - a.id);
  return (
    <Card
      title="Konsultasi terkait"
      subtitle="Permintaan konsultasi pelanggan ini, yang terbaru di paling atas."
    >
      {consultations.length === 0 ? (
        <p className="text-sm text-muted italic">
          Pelanggan ini belum pernah meminta konsultasi dengan admin.
        </p>
      ) : (
        <FoldedList
          items={consultations}
          unit="konsultasi"
          renderItem={(consultation) => {
            return (
              <li
                key={consultation.id}
                className="flex flex-col gap-1.5 rounded-xl bg-field px-4 py-3.5 text-sm ring-1 ring-divider ring-inset"
              >
                <span className="font-bold text-heading">
                  #{consultation.id} ·{" "}
                  {consultation.service_name ?? "Konsultasi umum"}
                </span>
                <span className="text-xs text-muted">
                  sesi #{consultation.sessionId} ·{" "}
                  {formatDayClock(consultation.created_at)}
                </span>
                <StatusChip status={consultation.status} />
              </li>
            );
          }}
        />
      )}
      {created && (
        <p role="status" className="mt-3 text-sm text-success-ink">
          Konsultasi #{created.consultation_id} dibuat dengan kode{" "}
          {created.ref_code}.{" "}
          <Link
            to="/konsultasi?status=pending"
            className="font-semibold underline underline-offset-2"
          >
            Lihat di Konsultasi
          </Link>
        </p>
      )}
      {sessions.length > 0 && (
        <button
          type="button"
          onClick={() => setDialogOpen(true)}
          className={`${SECONDARY_BUTTON_CLASS} mt-3 w-full gap-2`}
        >
          <PlusIcon />
          Buat konsultasi manual
        </button>
      )}
      {dialogOpen && (
        <NewConsultationDialog
          sessions={sessions}
          onClose={() => setDialogOpen(false)}
          onCreated={(consultation) => {
            setDialogOpen(false);
            setCreated(consultation);
            onCreated();
          }}
        />
      )}
    </Card>
  );
}

// Same columns and gap as the row above in ChatsPage, so the card edges line up with the contact
// list and the chat. Below 1024 px everything stacks in reading order.
const GRID_CLASS =
  "grid items-start gap-4 lg:grid-cols-[minmax(17rem,1fr)_minmax(0,2fr)]";

// detail: GET /api/chats/:contactId, or null while it loads
// onConsultationCreated(): asks for the detail again, so the new consultation joins the list
function ContactDetailPanel({ detail, onConsultationCreated }) {
  const showSkeleton = useLoadingIndicator(detail === null);
  if (showSkeleton) {
    return (
      <div role="status" className={GRID_CLASS}>
        <span className="sr-only">Memuat detail pelanggan…</span>
        <div className="flex min-w-0 flex-col gap-4">
          <Card title="Sesi berjalan">
            <SkeletonLines count={3} />
          </Card>
          <Card title="Konsultasi terkait">
            <SkeletonLines count={2} lineClassName="h-12" />
          </Card>
        </div>
        <Card title="Riwayat sesi">
          <SkeletonLines count={3} lineClassName="h-12" />
        </Card>
      </div>
    );
  }
  const { sessions, active_session: active } = detail;
  return (
    <div className={`animate-enter ${GRID_CLASS}`}>
      <div className="flex min-w-0 flex-col gap-4">
        <ActiveSessionCard
          active={active}
          session={sessions.find((session) => session.id === active?.id)}
        />
        <ConsultationsCard
          sessions={sessions}
          onCreated={onConsultationCreated}
        />
      </div>
      <HistoryCard sessions={sessions} />
    </div>
  );
}

export default ContactDetailPanel;
