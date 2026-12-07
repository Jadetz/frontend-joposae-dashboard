import { useCallback, useEffect, useState } from "react";
import { useLoadingIndicator } from "./useLoadingIndicator.js";

// Loads the data of one part of a page, so a failure stays inside that part (error-bagian.png).
//
// fetcher(signal, param) must be defined outside the component, so it is the same function on
// every render. param is what the request depends on (the period), or null.
// Changing param (a new period) starts over with the skeleton, because the old numbers answer
// another question. Changing reloadCount keeps the old data on screen, dimmed, until the new
// answer arrives.
//
// data is null while the skeleton is up, so a title or date outside SectionBody waits along.
// view: "skeleton", "ready", or "failed".
export function useSectionData(fetcher, param, reloadCount) {
  const [retryCount, setRetryCount] = useState(0);
  // Every request has a key. The result remembers the key it answers, so "still loading"
  // is simply "the newest result answers an older key". No state is set before the request.
  const requestKey = `${param}|${reloadCount}|${retryCount}`;
  const [result, setResult] = useState({
    key: null,
    param: null,
    data: null,
    error: null,
    loadedAt: null,
  });

  useEffect(() => {
    const controller = new AbortController();
    fetcher(controller.signal, param)
      .then((data) =>
        setResult({
          key: requestKey,
          param,
          data,
          error: null,
          loadedAt: new Date(),
        }),
      )
      .catch((error) => {
        if (controller.signal.aborted) {
          return;
        }
        setResult({
          key: requestKey,
          param,
          data: null,
          error,
          loadedAt: new Date(),
        });
      });
    // A newer request, or leaving the page, cancels this one.
    return () => controller.abort();
  }, [fetcher, param, requestKey]);

  const loading = result.key !== requestKey;
  const hasOldAnswer = result.data !== null && result.param === param;
  const showSkeleton = useLoadingIndicator(loading && !hasOldAnswer);
  const dimmed = useLoadingIndicator(loading && hasOldAnswer);
  const retry = useCallback(() => setRetryCount((count) => count + 1), []);

  let view = "ready";
  if (showSkeleton) {
    view = "skeleton";
  } else if (result.error) {
    view = "failed";
  }

  return {
    view,
    data: showSkeleton ? null : result.data,
    error: result.error,
    loadedAt: result.loadedAt,
    busy: showSkeleton || dimmed,
    dimmed,
    retry,
  };
}
