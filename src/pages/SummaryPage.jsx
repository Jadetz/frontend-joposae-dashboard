import { useState } from "react";
import { fetchBotHealth } from "../api/health.js";
import {
  DEFAULT_PERIOD,
  fetchConsultationStats,
  fetchDaily,
  fetchLastScreens,
  fetchSummary,
} from "../api/stats.js";
import BotStatusBanner from "../components/BotStatusBanner.jsx";
import PageHeader from "../components/PageHeader.jsx";
import SectionError from "../components/SectionError.jsx";
import Skeleton from "../components/Skeleton.jsx";
import ConsultationsCards from "../components/summary/ConsultationsCards.jsx";
import DailyChart from "../components/summary/DailyChart.jsx";
import PeriodPicker from "../components/summary/PeriodPicker.jsx";
import SessionResultCard from "../components/summary/SessionResultCard.jsx";
import SummaryCards from "../components/summary/SummaryCards.jsx";
import { useSectionData } from "../hooks/useSectionData.js";
import { formatClock, formatDateRange } from "../lib/formatTime.js";

// Ringkasan (ringkasan.png), the index page. One request per part of the page, so a failing
// endpoint only breaks its own cards. Changing the period reloads the period parts and dims the
// old numbers until the new ones arrive; the bot banner does not depend on the period.
function SummaryPage() {
  const [period, setPeriod] = useState(DEFAULT_PERIOD);
  const [reloadCount, setReloadCount] = useState(0);

  const bot = useSectionData(fetchBotHealth, null, reloadCount);
  const summary = useSectionData(fetchSummary, period, reloadCount);
  const daily = useSectionData(fetchDaily, period, reloadCount);
  const screens = useSectionData(fetchLastScreens, period, reloadCount);
  const consultations = useSectionData(
    fetchConsultationStats,
    period,
    reloadCount,
  );
  const busy = [bot, summary, daily, screens, consultations].some(
    (section) => section.busy,
  );
  const periodInfo = summary.data;

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Ringkasan"
        date={{
          label: "Periode",
          isRange: true,
          value: periodInfo
            ? formatDateRange(periodInfo.period_start, periodInfo.period_end)
            : null,
        }}
        note={
          periodInfo
            ? `Data per ${formatClock(periodInfo.generated_at)} WIB`
            : "Memuat data…"
        }
        busy={busy}
        onReload={() => setReloadCount((count) => count + 1)}
        aside={<PeriodPicker value={period} onChange={setPeriod} />}
      />

      {bot.view === "skeleton" && (
        <Skeleton className="h-12 w-full rounded-xl" />
      )}
      {bot.view === "ready" && (
        <div
          aria-busy={bot.busy}
          className={`animate-enter transition-opacity duration-300 ${bot.dimmed ? "opacity-55" : ""}`}
        >
          <BotStatusBanner
            bot={bot.data}
            now={bot.loadedAt}
            linkTo="/kesehatan"
          />
        </div>
      )}
      {bot.view === "failed" && (
        <div className="rounded-xl border border-line bg-card px-4 py-3 shadow-card">
          <SectionError
            title="Status bot"
            error={bot.error}
            onRetry={bot.retry}
            compact
          />
        </div>
      )}

      <SummaryCards section={summary} />

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <DailyChart section={daily} />
        <SessionResultCard summary={summary} screens={screens} />
      </div>

      <div className="grid grid-cols-1 items-start gap-5 md:grid-cols-2">
        <ConsultationsCards section={consultations} />
      </div>
    </div>
  );
}

export default SummaryPage;
