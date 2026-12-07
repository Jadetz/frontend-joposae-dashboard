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
import ComingSoonCard from "../components/health/ComingSoonCard.jsx";
import ConnectionStrip from "../components/health/ConnectionStrip.jsx";
import DataChecksCard from "../components/health/DataChecksCard.jsx";
import ErrorLogCard from "../components/health/ErrorLogCard.jsx";
import FrozenSessionsCard from "../components/health/FrozenSessionsCard.jsx";
import HealthStatusCards from "../components/health/HealthStatusCards.jsx";
import MediaStorageCard from "../components/health/MediaStorageCard.jsx";
import TimeoutsCard from "../components/health/TimeoutsCard.jsx";
import { useSectionData } from "../hooks/useSectionData.js";
import { formatDayClock } from "../lib/formatTime.js";

// Two columns from 1280 px; below that every card takes the full width.
const ROW_CLASS =
  "grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]";
// The pairs of small cards already fit side by side on a tablet (768 px).
const SMALL_ROW_CLASS =
  "grid grid-cols-1 items-start gap-5 md:grid-cols-2 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]";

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
        eyebrow={
          bot.loadedAt ? `Dicek ${formatDayClock(bot.loadedAt)} · WIB` : ""
        }
        title="Kesehatan sistem"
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

      <div className={ROW_CLASS}>
        <FrozenSessionsCard section={frozen} />
        <ClosuresCard section={overview} />
      </div>

      <div className={SMALL_ROW_CLASS}>
        <MediaStorageCard
          section={media}
          onDeleted={() => setMediaReloadCount((count) => count + 1)}
        />
        <TimeoutsCard section={overview} />
      </div>

      <div className={SMALL_ROW_CLASS}>
        <DataChecksCard section={overview} />
        <ComingSoonCard
          title="Layanan LLM"
          description="Balasan yang memakai aturan cadangan karena AI gagal."
          stage={6}
        />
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
