import { percent } from "../../lib/percent.js";
import { screenName } from "../../lib/screenNames.js";
import RankedBar from "./RankedBar.jsx";

// "Layar terakhir sebelum pergi", from GET /api/stats/last-screens: closed sessions only,
// grouped by current_state, largest first (brief, "Rumus"). The rows are not clickable until stage 7.
function LastScreensList({ screens }) {
  if (screens.length === 0) {
    return (
      <p className="rounded-lg bg-sunken p-4 text-sm text-muted inset-shadow-sunken">
        Belum ada sesi yang selesai di bot pada periode ini.
      </p>
    );
  }
  const total = screens.reduce((sum, screen) => sum + screen.count, 0);
  const max = screens[0].count;
  return (
    <ul className="flex flex-col gap-3">
      {screens.map((screen) => (
        <RankedBar
          key={screen.current_state}
          label={screenName(screen.current_state)}
          value={screen.count}
          max={max}
          barClass="bg-chart-resolved"
        >
          <span className="font-bold text-heading">{screen.count}</span> ·{" "}
          {percent(screen.count, total)}%
        </RankedBar>
      ))}
    </ul>
  );
}

export default LastScreensList;
