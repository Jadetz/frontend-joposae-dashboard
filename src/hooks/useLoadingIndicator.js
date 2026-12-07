import { useEffect, useRef, useState } from "react";

// The pace of every skeleton. The API often answers within 50 ms, and content that is swapped that
// fast reads as a flicker (Ja, 2026-12-08). So the skeleton comes at once and stays this long.
const MIN_VISIBLE_MS = 400;
// For a full-screen indicator, which would itself be the flicker: only when the wait is a real one.
export const ONLY_WHEN_SLOW_MS = 300;

// Turns "is it loading?" into "should the loading indicator be on screen?".
export function useLoadingIndicator(loading, showAfterMs = 0) {
  const [visible, setVisible] = useState(false);
  const shownAtRef = useRef(0);

  useEffect(() => {
    if (loading && !visible) {
      const timer = setTimeout(() => {
        shownAtRef.current = Date.now();
        setVisible(true);
      }, showAfterMs);
      return () => clearTimeout(timer);
    }

    if (!loading && visible) {
      const shownFor = Date.now() - shownAtRef.current;
      const timer = setTimeout(
        () => setVisible(false),
        Math.max(MIN_VISIBLE_MS - shownFor, 0),
      );
      return () => clearTimeout(timer);
    }
  }, [loading, visible, showAfterMs]);

  // Without a delay it counts from the first render, so there is no empty frame before the timer
  return visible || (loading && showAfterMs === 0);
}
