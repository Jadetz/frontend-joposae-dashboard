import { Link } from "react-router";
import { percent } from "../../lib/percent.js";
import SectionBody from "../SectionBody.jsx";
import Skeleton from "../Skeleton.jsx";

const CARD_CLASS =
  "flex min-h-44 flex-col items-center justify-between gap-3 rounded-2xl border border-line border-b-line-strong bg-card px-4 py-4 text-center shadow-card";

function NumberCard({ label, value, detail, valueClass = "text-heading" }) {
  return (
    <section className={CARD_CLASS}>
      <h3 className="min-h-10 text-sm font-medium text-secondary">{label}</h3>
      <p
        className={`text-[2.75rem] leading-none font-extrabold tracking-tight ${valueClass}`}
      >
        {value}
      </p>
      <p className="flex min-h-8 items-end text-xs text-muted">{detail}</p>
    </section>
  );
}

const cardsSkeleton = (
  <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-6">
    {Array.from({ length: 6 }, (_, index) => (
      <div key={index} className={CARD_CLASS}>
        <Skeleton className="h-3.5 w-24" />
        <Skeleton className="h-9 w-16" />
        <Skeleton className="h-3 w-28" />
      </div>
    ))}
  </div>
);

// The six number cards of ringkasan.png, from GET /api/stats/summary.
// Rules (brief, "Rumus"): finished = closed + handed_off; "selesai di bot" is closed out of finished.
// Parts the brief moves to stage 8 ("N terlambat", "sudah dicek") are left out, not dimmed.
function CardGrid({ data }) {
  const { conversations, customers } = data;
  const botShare = percent(conversations.closed, conversations.finished);
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-6">
      <NumberCard
        label="Percakapan"
        value={conversations.total}
        detail={`${conversations.finished} selesai · ${conversations.active} berjalan`}
      />
      <NumberCard
        label="Pelanggan"
        value={customers.total}
        detail={`${customers.new_customers} baru · ${customers.returning_customers} kembali`}
      />
      <NumberCard
        label="Selesai di bot"
        value={botShare === null ? "—" : `${botShare}%`}
        valueClass="text-brand-ink"
        detail={
          botShare === null
            ? "Belum ada sesi selesai"
            : `${conversations.closed} dari ${conversations.finished} sesi selesai`
        }
      />
      <NumberCard
        label="Dialihkan ke admin"
        value={conversations.handed_off}
        detail={`dari ${conversations.finished} sesi selesai`}
      />
      <NumberCard
        label="Selesai di bot, lanjut ke admin"
        value={conversations.handed_off_after_bot}
        detail="Konsultasi manual setelah sesi closed"
      />
      {/* Open queue right now, so it ignores the period (brief, celah 9). Clickable in stage 3 (celah 2). */}
      <Link
        to="/konsultasi?status=link_generated"
        className="flex min-h-44 flex-col items-center justify-between gap-3 rounded-2xl border border-highlight-line border-b-highlight-line-bottom bg-highlight-gradient px-4 py-4 text-center shadow-highlight hover:border-brand-edge"
      >
        <span className="min-h-10 text-sm font-bold text-warning-title">
          Belum ada kabar
        </span>
        <span className="text-[2.75rem] leading-none font-extrabold tracking-tight text-warning-ink">
          {data.consultations_waiting}
        </span>
        <span className="flex min-h-8 items-end text-xs font-semibold text-warning-title">
          saat ini · Cek konsultasi →
        </span>
      </Link>
    </div>
  );
}

function SummaryCards({ section }) {
  return (
    <div
      className={
        section.view === "failed"
          ? "rounded-2xl border border-line bg-card shadow-card"
          : ""
      }
    >
      <SectionBody
        section={section}
        title="Angka ringkasan"
        skeleton={cardsSkeleton}
      >
        {(data) => <CardGrid data={data} />}
      </SectionBody>
    </div>
  );
}

export default SummaryCards;
