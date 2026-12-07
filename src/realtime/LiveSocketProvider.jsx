import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import { apiGet } from "../api/client.js";
import { LiveSocketContext } from "./LiveSocketContext.js";

// How long to wait before trying again after the server refused or cut the socket.
// socket.io retries a dropped network by itself, but not a refusal.
const RETRY_AFTER_REFUSAL_MS = 5000;

// One live chat socket for as long as an admin is signed in (kontrak section 6). It sits
// around the whole layout, so the sidebar "N aktif" follows events on every page.
// The server only sends; this side never emits anything.
function LiveSocketProvider({ children }) {
  // Same origin as the page: Vite (development) or nginx (production) forwards /socket.io.
  // WebSocket only, matching the server, so the handshake always carries the Origin header.
  const [socket] = useState(() =>
    io({
      transports: ["websocket"],
      withCredentials: true,
      autoConnect: false,
    }),
  );
  const [connection, setConnection] = useState({
    status: "connecting",
    downSince: null,
  });
  const [syncTick, setSyncTick] = useState(0);

  useEffect(() => {
    let retryTimer = null;
    let connectedBefore = false;

    const markDown = () =>
      setConnection((current) => ({
        status: "reconnecting",
        downSince: current.downSince ?? Date.now(),
      }));
    const retryLater = () => {
      clearTimeout(retryTimer);
      retryTimer = setTimeout(() => socket.connect(), RETRY_AFTER_REFUSAL_MS);
    };
    // A refusal or a cut may mean the login is over. /me answers that: a 401 runs the usual
    // "sesi habis" flow in client.js (and this provider unmounts); anything else retries.
    const retryIfStillSignedIn = () => {
      apiGet("/api/auth/me")
        .then(retryLater)
        .catch((error) => {
          if (error.status !== 401) {
            retryLater();
          }
        });
    };

    function handleConnect() {
      setConnection({ status: "live", downSince: null });
      if (connectedBefore) {
        setSyncTick((tick) => tick + 1);
      }
      connectedBefore = true;
    }
    function handleDisconnect(reason) {
      markDown();
      // The server cut this socket on purpose: logout elsewhere, revoke, or the session ended
      if (reason === "io server disconnect") {
        retryIfStillSignedIn();
      }
    }
    function handleConnectError(error) {
      markDown();
      // socket.active: a network problem that socket.io keeps retrying by itself
      if (socket.active) {
        return;
      }
      if (error.data?.code === "auth.session_required") {
        retryIfStillSignedIn();
        return;
      }
      retryLater();
    }
    // The socket is fine, but the API gets no news from the database: "Live" would be a lie
    function handleLiveDown() {
      markDown();
    }
    // The API's database listener reconnected: notices sent meanwhile are lost
    function handleResync() {
      setConnection({ status: "live", downSince: null });
      setSyncTick((tick) => tick + 1);
    }

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("connect_error", handleConnectError);
    socket.on("live:down", handleLiveDown);
    socket.on("resync", handleResync);
    socket.connect();
    return () => {
      clearTimeout(retryTimer);
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("connect_error", handleConnectError);
      socket.off("live:down", handleLiveDown);
      socket.off("resync", handleResync);
      socket.disconnect();
    };
  }, [socket]);

  return (
    <LiveSocketContext.Provider value={{ socket, ...connection, syncTick }}>
      {children}
    </LiveSocketContext.Provider>
  );
}

export default LiveSocketProvider;
