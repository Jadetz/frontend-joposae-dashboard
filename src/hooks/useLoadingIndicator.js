import { useEffect, useRef, useState } from "react";

// A quick answer shows no indicator at all; a slow one shows it long enough to read.
const SHOW_AFTER_MS = 300;
const MIN_VISIBLE_MS = 500;

// Turns "is it loading?" into "should the loading indicator be on screen?".
export function useLoadingIndicator(loading) {
  const [visible, setVisible] = useState(false);
  const shownAtRef = useRef(0);

  useEffect(() => {
    if (loading && !visible) {
      const timer = setTimeout(() => {
        shownAtRef.current = Date.now();
        setVisible(true);
      }, SHOW_AFTER_MS);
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
  }, [loading, visible]);

  return visible;
}
