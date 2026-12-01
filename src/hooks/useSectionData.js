import { useCallback, useEffect, useState } from "react";
import { useLoadingIndicator } from "./useLoadingIndicator.js";

// Loads the data of one part of a page, so a failure stays inside that part (error-bagian.png).
//
// fetcher(signal, param) must be defined outside the component, so it is the same function on
// every render. param is what the request depends on (the period), or null.
// Changing param or reloadCount loads again. The old data stays on screen, dimmed, until the
// new answer arrives (brief, "Muat ulang atau ganti periode").
//
// view: "waiting" (first load, nothing shown yet), "skeleton", "ready", or "failed".
export function useSectionData(fetcher, param, reloadCount) {
  const [retryCount, setRetryCount] = useState(0);
  // Every request has a key. The result remembers the key it answers, so "still loading"
  // is simply "the newest result answers an older key". No state is set before the request.
  const requestKey = `${param}|${reloadCount}|${retryCount}`;
  const [result, setResult] = useState({
    key: null,
    data: null,
    error: null,
    loadedAt: null,
  });

  useEffect(() => {
    const controller = new AbortController();
    fetcher(controller.signal, param)
      .then((data) =>
        setResult({ key: requestKey, data, error: null, loadedAt: new Date() }),
      )
      .catch((error) => {
        if (controller.signal.aborted) {
          return;
        }
        setResult({ key: requestKey, data: null, error, loadedAt: new Date() });
      });
    // A newer request, or leaving the page, cancels this one.
    return () => controller.abort();
  }, [fetcher, param, requestKey]);

  const loading = result.key !== requestKey;
  const firstLoad = loading && result.data === null;
  const showSkeleton = useLoadingIndicator(firstLoad);
  const dimmed = useLoadingIndicator(loading && result.data !== null);
  const retry = useCallback(() => setRetryCount((count) => count + 1), []);

  let view = "ready";
  if (showSkeleton) {
    // Hold the answer back while the skeleton is up, so it does not flash under it.
    view = "skeleton";
  } else if (firstLoad) {
    view = "waiting";
  } else if (result.error) {
    view = "failed";
  }

  return {
    view,
    data: result.data,
    error: result.error,
    loadedAt: result.loadedAt,
    busy: loading,
    dimmed,
    retry,
  };
}
