import { useState } from "react";
import {
  fetchBotHealth,
  fetchConnectionHistory,
  fetchErrorSummaries,
  fetchFrozenSessions,
  fetchHealthOverview,
  fetchMediaStorage,
} from "../api/health.js";
import BotStatusBanner from "../components/BotStatusBanner.jsx";
import PageHeader from "../components/PageHeader.jsx";
import Skeleton from "../components/Skeleton.jsx";
import ClosuresCard from "../components/health/ClosuresCard.jsx";
import ConnectionStrip from "../components/health/ConnectionStrip.jsx";
import DataChecksCard from "../components/health/DataChecksCard.jsx";
import ErrorLogCard from "../components/health/ErrorLogCard.jsx";
import FrozenSessionsCard from "../components/health/FrozenSessionsCard.jsx";
import HealthStatusCards from "../components/health/HealthStatusCards.jsx";
import MediaStorageCard from "../components/health/MediaStorageCard.jsx";
import TimeoutsCard from "../components/health/TimeoutsCard.jsx";
import { useSectionData } from "../hooks/useSectionData.js";
import { formatDayClock } from "../lib/formatTime.js";

// Kesehatan sistem (kesehatan.png, kesehatan-error.png). Six requests, one per endpoint,
// so a failing endpoint only breaks its own cards. No polling: data loads on open and on Muat ulang.
function HealthPage() {
  const [reloadCount, setReloadCount] = useState(0);
  // Bumped after "Tandai sudah dicek", so only the error list reloads
  const [errorReloadCount, setErrorReloadCount] = useState(0);
  // Bumped after "Hapus file lama", so only the media cards reload
  const [mediaReloadCount, setMediaReloadCount] = useState(0);

  const bot = useSectionData(fetchBotHealth, null, reloadCount);
  const overview = useSectionData(fetchHealthOverview, null, reloadCount);
  const frozen = useSectionData(fetchFrozenSessions, null, reloadCount);
  const connection = useSectionData(fetchConnectionHistory, null, reloadCount);
  const media = useSectionData(
    fetchMediaStorage,
    null,
    reloadCount + mediaReloadCount,
  );
  const errors = useSectionData(
    fetchErrorSummaries,
    null,
    reloadCount + errorReloadCount,
  );
  const busy = [bot, overview, frozen, connection, media, errors].some(
    (section) => section.busy,
  );

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Kesehatan sistem"
        note="Keadaan bot, database, dan penyimpanan pada saat terakhir dicek."
        date={{
          label: "Terakhir dicek",
          value: bot.loadedAt ? `${formatDayClock(bot.loadedAt)} WIB` : null,
        }}
        busy={busy}
        onReload={() => setReloadCount((count) => count + 1)}
      />

      {bot.view === "skeleton" && (
        <Skeleton className="h-12 w-full rounded-xl" />
      )}
      {bot.view === "ready" && (
        <div
          aria-busy={bot.busy}
          className={`transition-opacity motion-reduce:transition-none ${bot.dimmed ? "opacity-55" : ""}`}
        >
          <BotStatusBanner bot={bot.data} now={bot.loadedAt} />
        </div>
      )}

      <HealthStatusCards bot={bot} overview={overview} media={media} />

      {/* Two columns from 1280 px, each stacked on its own, so a tall card leaves no hole beside it.
          On tablets the small cards of the second column sit in pairs. */}
      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="grid grid-cols-1 gap-5">
          <FrozenSessionsCard section={frozen} />
          <MediaStorageCard
            section={media}
            onDeleted={() => setMediaReloadCount((count) => count + 1)}
          />
        </div>
        <div className="grid grid-cols-1 items-start gap-5 md:grid-cols-2 xl:grid-cols-1">
          <ClosuresCard section={overview} />
          <TimeoutsCard section={overview} />
          <div className="md:col-span-2 xl:col-span-1">
            <DataChecksCard section={overview} />
          </div>
        </div>
      </div>

      <ErrorLogCard
        section={errors}
        onResolved={() => setErrorReloadCount((count) => count + 1)}
      />

      <ConnectionStrip section={connection} />
    </div>
  );
}

export default HealthPage;
