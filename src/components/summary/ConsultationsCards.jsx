import { Link } from "react-router";
import { formatDayClock } from "../../lib/formatTime.js";
import { percent } from "../../lib/percent.js";
import Card from "../Card.jsx";
import SectionBody from "../SectionBody.jsx";
import SkeletonLines from "../SkeletonLines.jsx";
import SourceLabel from "../SourceLabel.jsx";
import StatusChip from "../StatusChip.jsx";
import RankedBar from "./RankedBar.jsx";

// A request without a service is grouped as "Umum" by the API.
const GENERAL_SERVICE = "Umum";
// The API sends the 8 newest. Five keep this card about as tall as the one beside it.
const RECENT_ROWS = 5;

// "Konsultasi per layanan", from per_service of GET /api/stats/consultations.
// people is counted per service by the API, so the people of two services are not added up here:
// one customer can ask about both.
function PerServiceList({ rows }) {
  if (rows.length === 0) {
    return (
      <p className="rounded-lg bg-sunken p-4 text-sm text-muted inset-shadow-sunken">
        Belum ada permintaan konsultasi pada periode ini.
      </p>
    );
  }
  const total = rows.reduce((sum, row) => sum + row.requests, 0);
  const max = rows[0].requests;
  return (
    <>
      <ul className="flex flex-col gap-3.5">
        {/* The API groups by service id, so two services may share a name: the index keeps keys unique */}
        {rows.map((row, index) => (
          <RankedBar
            key={`${index}-${row.service_name}`}
            label={row.service_name}
            value={row.requests}
            max={max}
            barClass="bg-chart-handed-off"
          >
            <span className="font-bold text-heading">
              {row.requests} permintaan
            </span>{" "}
            · {row.people} orang · {percent(row.requests, total)}%
          </RankedBar>
        ))}
      </ul>
      {rows.some((row) => row.service_name === GENERAL_SERVICE) && (
        <p className="pt-4 text-xs text-muted italic">
          Umum berisi pertanyaan yang tidak terikat satu layanan.
        </p>
      )}
    </>
  );
}

// "Konsultasi terbaru": the newest of the period, name only (the API sends no phone number).
// The rows are not clickable until stage 7.
function RecentList({ rows }) {
  if (rows.length === 0) {
    return (
      <p className="rounded-lg bg-sunken p-4 text-sm text-muted inset-shadow-sunken">
        Belum ada permintaan konsultasi pada periode ini.
      </p>
    );
  }
  return (
    <ul className="divide-y divide-divider">
      {rows.map((row) => (
        <li
          key={row.consultation_id}
          className="flex items-center justify-between gap-3 py-3"
        >
          <div className="min-w-0">
            <p className="truncate font-semibold text-heading">
              {row.display_name ?? "Tanpa nama"}
            </p>
            <p className="text-xs text-muted">
              {row.service_name} · {formatDayClock(row.created_at)}
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 max-sm:flex-col max-sm:items-end">
            <SourceLabel source={row.source} />
            <StatusChip status={row.status} />
          </div>
        </li>
      ))}
    </ul>
  );
}

const perServiceSubtitle = (data) => {
  if (!data) {
    return "Diurutkan dari yang terbanyak";
  }
  const total = data.per_service.reduce((sum, row) => sum + row.requests, 0);
  return `${total} permintaan, diurutkan dari yang terbanyak`;
};

// Both cards read the same request, so one failure shows in both and one Muat ulang fixes both.
function ConsultationsCards({ section }) {
  const recent = section.data?.recent.slice(0, RECENT_ROWS);
  return (
    <>
      <Card
        title="Konsultasi per layanan"
        subtitle={perServiceSubtitle(section.data)}
      >
        <SectionBody
          section={section}
          title="Konsultasi per layanan"
          skeleton={<SkeletonLines count={5} lineClassName="h-6" />}
        >
          {(data) => <PerServiceList rows={data.per_service} />}
        </SectionBody>
      </Card>
      <Card
        title="Konsultasi terbaru"
        subtitle={
          recent
            ? `${recent.length} permintaan terakhir`
            : "Permintaan terakhir"
        }
        action={
          <Link
            to="/konsultasi"
            className="text-sm font-semibold text-link underline underline-offset-2 hover:text-navy"
          >
            Lihat semua
          </Link>
        }
      >
        <SectionBody
          section={section}
          title="Konsultasi terbaru"
          skeleton={<SkeletonLines count={5} lineClassName="h-8" />}
        >
          {() => <RecentList rows={recent} />}
        </SectionBody>
      </Card>
    </>
  );
}

export default ConsultationsCards;
