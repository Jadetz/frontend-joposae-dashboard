import { createContext, useContext } from "react";

// What LiveSocketProvider shares:
// - socket: the socket.io client, for socket.on / socket.off in an effect;
// - status: "connecting" | "live" | "reconnecting"; downSince: when it dropped, or null;
// - syncTick: goes up after every reconnect and resync, so a page reloads what it may have missed.
export const LiveSocketContext = createContext(null);

export function useLiveSocket() {
  return useContext(LiveSocketContext);
}
