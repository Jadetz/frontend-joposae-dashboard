import { useEffect, useState } from "react";
import { fetchNavBadges } from "../api/nav.js";
import { useLiveSocket } from "../realtime/LiveSocketContext.js";
import { useLiveRefresh } from "./useLiveRefresh.js";

// The sidebar numbers, asked again on every page change (brief, celah 7: no polling).
// null before the first answer and after a failed one: the sidebar then shows no number,
// rather than an old one it can no longer vouch for.
// Also asked again after a live chat session starts, closes or is handed off (at most once per
// 2 s, kontrak section 6), and after a reconnect: the socket carries no counts itself.
const LIVE_REFRESH_GAP_MS = 2000;

export function useNavBadges(pathname) {
  const [badges, setBadges] = useState(null);
  const liveTick = useLiveRefresh("conversation:update", LIVE_REFRESH_GAP_MS);
  const { syncTick } = useLiveSocket();

  useEffect(() => {
    const controller = new AbortController();
    fetchNavBadges(controller.signal)
      .then((data) => setBadges(data))
      .catch(() => {
        if (!controller.signal.aborted) {
          setBadges(null);
        }
      });
    // A newer page change, or leaving the layout, cancels the request in flight.
    return () => controller.abort();
  }, [pathname, liveTick, syncTick]);

  return badges;
}
