import { Link } from "react-router";
import {
  formatClock,
  formatDuration,
  minutesBetween,
} from "../lib/formatTime.js";

// What the banner says, from GET /api/health/bot. now = when that answer arrived.
// tone picks the colors; the bot process also runs the sweeper, so offline means no sweeping either.
const describeBot = (bot, now) => {
  if (bot.connection_state === null) {
    return {
      tone: "danger",
      title: "Bot belum pernah tersambung",
      detail:
        "Jalankan bot dan pasangkan nomornya. Statusnya muncul setelah denyut pertama.",
    };
  }
  if (bot.online) {
    return {
      tone: "success",
      title: "Bot online",
      detail: `Denyut terakhir ${formatClock(bot.last_seen_at)} WIB`,
    };
  }
  // bot_status has state_changed_at and last_seen_at NOT NULL, so offline_since is always set here
  const offlineFor = formatDuration(minutesBetween(bot.offline_since, now));
  return {
    tone: "danger",
    title: `Bot offline sejak ${formatClock(bot.offline_since)} WIB`,
    detail: `Denyut terakhir ${formatClock(bot.last_seen_at)} · status koneksi ${bot.connection_state} · ${offlineFor} lalu.`,
    note: "Penyapu ikut berhenti, jadi sesi tidak ditutup sampai bot nyala lagi.",
  };
};

const TONE_CLASSES = {
  success: {
    box: "border-success-line bg-success-gradient",
    dot: "bg-dot-live",
    title: "text-success-ink",
    detail: "text-success-body",
  },
  danger: {
    box: "border-danger-line bg-danger-soft",
    dot: "bg-dot-problem",
    title: "text-danger-title",
    detail: "text-danger-body",
  },
};

// Bot status line at the top of Ringkasan and Kesehatan sistem.
// linkTo: on Ringkasan the banner opens Kesehatan sistem (brief, "Klik angka ke sesi").
function BotStatusBanner({ bot, now, linkTo }) {
  const { tone, title, detail, note } = describeBot(bot, now);
  const classes = TONE_CLASSES[tone];
  const body = (
    <>
      <span
        aria-hidden="true"
        className={`mt-1.5 size-2.5 shrink-0 rounded-full ${classes.dot}`}
      />
      <span className="flex min-w-0 flex-wrap gap-x-3 gap-y-0.5">
        <span className={`font-bold ${classes.title}`}>{title}</span>
        <span className={classes.detail}>
          {detail}
          {/* Left out on phones, where it would make the banner four lines long */}
          {note && <span className="hidden sm:inline"> {note}</span>}
        </span>
      </span>
    </>
  );
  const boxClass = `flex items-start gap-3 rounded-xl border px-4 py-3 text-sm ${classes.box}`;

  if (linkTo) {
    return (
      <Link
        to={linkTo}
        className={`${boxClass} hover:border-line-stronger hover:shadow-card`}
      >
        {body}
      </Link>
    );
  }
  return (
    <div role="status" className={boxClass}>
      {body}
    </div>
  );
}

export default BotStatusBanner;
