import Card from "../Card.jsx";
import SectionBody from "../SectionBody.jsx";
import SkeletonLines from "../SkeletonLines.jsx";

// idle_timeout_minutes of the sessions closed in 7 days. More than one value means a test
// timeout was left in .env, so every value other than the bot's current one is marked.
function TimeoutsBody({ timeouts }) {
  const current = timeouts.current_minutes;
  return (
    <div className="flex flex-col gap-2.5">
      {timeouts.used_7d.length === 0 && (
        <p className="rounded-lg bg-sunken p-4 text-sm text-muted inset-shadow-sunken">
          Belum ada sesi yang ditutup dalam 7 hari terakhir.
        </p>
      )}
      {timeouts.used_7d.map((row) => {
        const isCurrent = row.idle_timeout_minutes === current;
        const marked = timeouts.mixed && !isCurrent;
        return (
          <div
            key={row.idle_timeout_minutes}
            className={`flex flex-wrap items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-sm ${
              marked
                ? "bg-warning-banner text-warning-title ring-1 ring-warning-line ring-inset"
                : "bg-sunken"
            }`}
          >
            <span>
              <span className="font-bold">
                {row.idle_timeout_minutes} menit
              </span>
              {isCurrent && " · nilai yang dipakai bot sekarang"}
              {marked && " · nilai lain terdeteksi"}
            </span>
            <span>{row.count} sesi</span>
          </div>
        );
      })}
      <p className="text-xs text-muted">
        {current === null
          ? "Bot belum menulis timeout yang sedang dipakai."
          : `Bot sekarang memakai ${current} menit.`}
      </p>
    </div>
  );
}

function TimeoutsCard({ section }) {
  return (
    <Card
      title="Timeout yang terpakai · 7 hari"
      subtitle="Dari idle_timeout_minutes tiap sesi yang ditutup"
    >
      <SectionBody
        section={section}
        title="Timeout"
        skeleton={<SkeletonLines count={3} lineClassName="h-9" />}
      >
        {(data) => <TimeoutsBody timeouts={data.timeouts} />}
      </SectionBody>
    </Card>
  );
}

export default TimeoutsCard;
