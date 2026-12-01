import { formatDuration } from "../../lib/formatTime.js";
import Card from "../Card.jsx";
import SectionBody from "../SectionBody.jsx";
import SkeletonLines from "../SkeletonLines.jsx";

// One labelled bar; width is this count's share of all closures.
function ClosureBar({ label, count, total, barClass }) {
  const width = total === 0 ? 0 : (count / total) * 100;
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex justify-between gap-3 text-sm">
        <span>{label}</span>
        <span className="font-bold text-heading">{count}</span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-track">
        <div
          className={`h-full rounded-full ${barClass}`}
          style={{ width: `${width}%` }}
        />
      </div>
    </div>
  );
}

// Late = closed_at − (last message + timeout), sweeper closures only (brief, "Keterlambatan penutupan").
// The API sends the average, so the label says rata-rata, not median as in the mockup.
function ClosuresBody({ closures }) {
  const total = closures.by_sweeper + closures.by_bot;
  if (total === 0) {
    return (
      <p className="rounded-lg bg-sunken p-4 text-sm text-muted inset-shadow-sunken">
        Belum ada sesi yang ditutup dalam 7 hari terakhir.
      </p>
    );
  }
  const average = closures.sweeper_delay_avg_minutes;
  const worst = closures.sweeper_delay_max_minutes;
  return (
    <div className="flex flex-col gap-4">
      <ClosureBar
        label="Ditutup penyapu"
        count={closures.by_sweeper}
        total={total}
        barClass="bg-brand"
      />
      <ClosureBar
        label="Ditutup bot (pelanggan kembali)"
        count={closures.by_bot}
        total={total}
        barClass="bg-brand-edge"
      />
      <dl className="flex flex-col gap-2 border-t border-divider pt-4 text-sm">
        <div className="flex justify-between gap-3">
          <dt className="text-muted">Telat ditutup, rata-rata</dt>
          <dd className="font-bold text-heading">
            {average === null
              ? "—"
              : `${formatDuration(Math.max(average, 0))} lewat batas`}
          </dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-muted">Paling telat</dt>
          <dd className="font-bold text-heading">
            {worst === null ? "—" : formatDuration(Math.max(worst, 0))}
          </dd>
        </div>
      </dl>
    </div>
  );
}

function ClosuresCard({ section }) {
  const closures = section.data?.closures_7d;
  const total = closures ? closures.by_sweeper + closures.by_bot : null;
  return (
    <Card
      title="Penutupan sesi · 7 hari"
      subtitle={
        total === null
          ? "Sesi yang ditutup penyapu dan bot"
          : `${total} sesi ditutup`
      }
    >
      <SectionBody
        section={section}
        title="Penutupan sesi"
        skeleton={<SkeletonLines count={4} />}
      >
        {(data) => <ClosuresBody closures={data.closures_7d} />}
      </SectionBody>
    </Card>
  );
}

export default ClosuresCard;
