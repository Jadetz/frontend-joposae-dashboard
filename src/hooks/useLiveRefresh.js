import { useEffect, useState } from "react";
import { useLiveSocket } from "../realtime/LiveSocketContext.js";

// A number that goes up when the socket event arrives, at most once per minGapMs. A burst of
// events gives one refresh now and one at the end of the gap, so the last change is never missed.
// Used as an effect dependency: "ask the API again" without asking on every single event.
export function useLiveRefresh(eventName, minGapMs) {
  const { socket } = useLiveSocket();
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let timer = null;
    let lastRun = 0;
    function handleEvent() {
      if (timer !== null) {
        return;
      }
      const wait = Math.max(lastRun + minGapMs - Date.now(), 0);
      timer = setTimeout(() => {
        timer = null;
        lastRun = Date.now();
        setTick((current) => current + 1);
      }, wait);
    }
    socket.on(eventName, handleEvent);
    return () => {
      socket.off(eventName, handleEvent);
      clearTimeout(timer);
    };
  }, [socket, eventName, minGapMs]);

  return tick;
}
