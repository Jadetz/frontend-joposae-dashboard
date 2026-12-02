import { useEffect, useState } from "react";
import { fetchNavBadges } from "../api/nav.js";

// The sidebar numbers, asked again on every page change (brief, celah 7: no polling).
// null before the first answer and after a failed one: the sidebar then shows no number,
// rather than an old one it can no longer vouch for.

export function useNavBadges(pathname) {
  const [badges, setBadges] = useState(null);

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
  }, [pathname]);

  return badges;
}
