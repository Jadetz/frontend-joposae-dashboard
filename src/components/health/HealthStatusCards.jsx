import { formatBytes } from "../../lib/formatBytes.js";
import {
  formatClock,
  formatDuration,
  minutesBetween,
} from "../../lib/formatTime.js";
import SectionBody from "../SectionBody.jsx";
import Skeleton from "../Skeleton.jsx";

const VALUE_TONES = {
  success: { text: "text-success-ink", dot: "bg-dot-live" },
  warning: { text: "text-warning-ink", dot: "bg-dot-reconnecting" },
  danger: { text: "text-danger-ink", dot: "bg-dot-problem" },
  neutral: { text: "text-heading", dot: null },
};

function StatusCard({ label, className = "", children }) {
  return (
    <section
      className={`flex min-h-30 flex-col gap-2 rounded-2xl border border-line border-b-line-strong bg-card p-4 shadow-card ${className}`}
    >
      <h3 className="text-sm font-medium text-secondary">{label}</h3>
      {children}
    </section>
  );
}

// The big line of a card (a dot when the tone has one) and the small line under it.
function StatusValue({ tone, value, detail }) {
  const { text, dot } = VALUE_TONES[tone];
  return (
    <div className="flex flex-col gap-1.5">
      <p className={`flex items-center gap-2 text-xl font-extrabold ${text}`}>
        {dot && (
          <span aria-hidden="true" className={`size-2.5 rounded-full ${dot}`} />
        )}
        {value}
      </p>
      <p className="text-xs text-muted">{detail}</p>
    </div>
  );
}

const valueSkeleton = (
  <div className="flex flex-col gap-2">
    <Skeleton className="h-6 w-28" />
    <Skeleton className="h-3 w-36" />
  </div>
);

function BotValue({ bot, now }) {
  if (bot.connection_state === null) {
    return (
      <StatusValue
        tone="danger"
        value="Belum tersambung"
        detail="Belum ada denyut"
      />
    );
  }
  if (bot.online) {
    return (
      <StatusValue
        tone="success"
        value="Online"
        detail={`open · denyut ${formatClock(bot.last_seen_at)}`}
      />
    );
  }
  const offlineFor = formatDuration(minutesBetween(bot.offline_since, now));
  return (
    <StatusValue
      tone="danger"
      value="Offline"
      detail={`${bot.connection_state} sejak ${formatClock(bot.offline_since)} · ${offlineFor}`}
    />
  );
}

// Stale = no successful round for 3 × the interval (computed by the API, brief "Penyapu bermasalah").
function SweeperValue({ sweeper }) {
  const failures =
    sweeper.failed_24h > 0
      ? ` · gagal ${sweeper.failed_24h}× dalam 24 jam`
      : "";
  if (sweeper.last_run_at === null) {
    return (
      <StatusValue
        tone="warning"
        value="Belum jalan"
        detail={`Bot belum mencatat putaran penyapu${failures}`}
      />
    );
  }
  return (
    <StatusValue
      tone={sweeper.stale ? "warning" : "success"}
      value={sweeper.stale ? "Berhenti" : "Aktif"}
      detail={`Putaran terakhir ${formatClock(sweeper.last_run_at)}${failures}`}
    />
  );
}

function FrozenValue({ frozen }) {
  if (frozen.limit_minutes === null) {
    return (
      <StatusValue
        tone="neutral"
        value="—"
        detail="Batasnya belum diketahui, bot belum menulis pengaturannya"
      />
    );
  }
  return (
    <StatusValue
      tone={frozen.count > 0 ? "warning" : "neutral"}
      value={`${frozen.count} sesi`}
      detail={`Masih aktif, sudah lewat ${frozen.limit_minutes} menit`}
    />
  );
}

function DiskValue({ media }) {
  const low = media.free_percent < media.warn_free_percent;
  return (
    <StatusValue
      tone={low ? "warning" : "neutral"}
      value={`${formatBytes(media.disk_free_bytes)} sisa`}
      detail={`dari ${formatBytes(media.disk_total_bytes)} · ${low ? "hampir penuh" : "aman"}`}
    />
  );
}

// The row of five small cards under the banner. bot, overview and media are useSectionData results.
// Two per row on phones, three on tablets (768 px), five from 1280 px. The fifth card is two
// columns wide until then, so the last row has no hole.
function HealthStatusCards({ bot, overview, media }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-5">
      <StatusCard label="Koneksi bot">
        <SectionBody
          section={bot}
          title="Koneksi bot"
          skeleton={valueSkeleton}
          compact
        >
          {(data) => <BotValue bot={data} now={bot.loadedAt} />}
        </SectionBody>
      </StatusCard>
      <StatusCard label="Database">
        <SectionBody
          section={overview}
          title="Database"
          skeleton={valueSkeleton}
          compact
        >
          {(data) => (
            <StatusValue
              tone="success"
              value="Terhubung"
              detail={`Dicek ${formatClock(overview.loadedAt)} · ${data.database.latency_ms} ms`}
            />
          )}
        </SectionBody>
      </StatusCard>
      <StatusCard label="Penyapu">
        <SectionBody
          section={overview}
          title="Penyapu"
          skeleton={valueSkeleton}
          compact
        >
          {(data) => <SweeperValue sweeper={data.sweeper} />}
        </SectionBody>
      </StatusCard>
      <StatusCard label="Sesi beku">
        <SectionBody
          section={overview}
          title="Sesi beku"
          skeleton={valueSkeleton}
          compact
        >
          {(data) => <FrozenValue frozen={data.frozen_sessions} />}
        </SectionBody>
      </StatusCard>
      <StatusCard label="Ruang disk" className="col-span-2 xl:col-span-1">
        <SectionBody
          section={media}
          title="Ruang disk"
          skeleton={valueSkeleton}
          compact
        >
          {(data) => <DiskValue media={data} />}
        </SectionBody>
      </StatusCard>
    </div>
  );
}

export default HealthStatusCards;
