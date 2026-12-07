import { useEffect, useRef, useState } from "react";
import { fetchChatDetail, fetchMessages } from "../api/chats.js";
import { useLiveSocket } from "../realtime/LiveSocketContext.js";

// One open chat: the contact's detail (sessions, active session) and its messages, newest page
// first, older pages on request, new ones from the socket. The caller mounts it with
// key={contactId}, so switching contacts starts from a clean state.
//
// Returns { detail, messages, view, error, hasMoreBefore, loadingOlder, loadOlder, applyMessage,
// refreshDetail, retry }. applyMessage(message) puts a newer copy of one message on screen (after a
// delete); refreshDetail() asks for the sessions again (after a consultation was added).

// Keeps one copy per id, oldest first: socket events and catch-up pages can overlap
const mergeMessages = (list, incoming) => {
  const byId = new Map(list.map((message) => [message.id, message]));
  for (const message of incoming) {
    byId.set(message.id, message);
  }
  return [...byId.values()].sort((a, b) => a.id - b.id);
};

// After "Hapus file lama" the server sends one event for all files: { cutoff, deleted_at,
// deleted_by }. Every file stored before the cutoff is gone, the same rule the server deleted by.
const markCleaned = (message, { cutoff, deleted_at, deleted_by }) =>
  message.media?.status === "stored" &&
  new Date(message.created_at) < new Date(cutoff)
    ? {
        ...message,
        media: {
          ...message.media,
          status: "deleted",
          url: null,
          deleted_at,
          deleted_by,
        },
      }
    : message;

export function useChatThread(contactId) {
  const { socket, syncTick } = useLiveSocket();
  const [thread, setThread] = useState({ state: "loading" });
  const [detail, setDetail] = useState(null);
  const [detailTick, setDetailTick] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const [loadingOlder, setLoadingOlder] = useState(false);
  // The newest id on screen, read by the catch-up after a reconnect. Kept in a ref because the
  // socket handlers and the catch-up loop run outside rendering.
  const newestIdRef = useRef(null);

  useEffect(() => {
    if (thread.state === "ready") {
      newestIdRef.current = thread.messages.at(-1)?.id ?? null;
    }
  }, [thread]);

  // Newest page of messages
  useEffect(() => {
    const controller = new AbortController();
    fetchMessages(contactId, {}, controller.signal)
      .then((data) =>
        setThread({
          state: "ready",
          messages: data.messages,
          hasMoreBefore: data.has_more_before,
        }),
      )
      .catch((error) => {
        if (!controller.signal.aborted) {
          setThread({ state: "failed", error });
        }
      });
    return () => controller.abort();
  }, [contactId, attempt]);

  // Sessions and the active session: at open, after a session change, after a reconnect
  useEffect(() => {
    const controller = new AbortController();
    fetchChatDetail(contactId, controller.signal)
      .then(setDetail)
      .catch(() => {
        // The chat still works without the panel; the next session event asks again
      });
    return () => controller.abort();
  }, [contactId, detailTick, syncTick, attempt]);

  // Messages missed while the socket was down: every page after the newest id, until the API
  // says there is nothing more (has_more_after, kontrak section 3).
  useEffect(() => {
    if (syncTick === 0) {
      return;
    }
    const controller = new AbortController();
    async function catchUp() {
      let after = newestIdRef.current;
      if (after === null) {
        setAttempt((count) => count + 1);
        return;
      }
      let more = true;
      while (more) {
        const data = await fetchMessages(
          contactId,
          { after },
          controller.signal,
        );
        setThread((current) =>
          current.state === "ready"
            ? {
                ...current,
                messages: mergeMessages(current.messages, data.messages),
              }
            : current,
        );
        more = data.has_more_after && data.messages.length > 0;
        after = data.messages.at(-1)?.id ?? after;
      }
    }
    catchUp().catch(() => {
      // Left as is; the next reconnect or a page reload fills the gap
    });
    return () => controller.abort();
  }, [syncTick, contactId]);

  // Live events for this contact only
  useEffect(() => {
    function handleNew({ message, contact }) {
      if (contact?.contact_id !== contactId) {
        return;
      }
      setThread((current) =>
        current.state === "ready"
          ? { ...current, messages: mergeMessages(current.messages, [message]) }
          : current,
      );
    }
    // A media status change: replace the message if it is on screen, ignore it otherwise
    function handleUpdate({ message }) {
      setThread((current) =>
        current.state === "ready" &&
        current.messages.some((shown) => shown.id === message.id)
          ? { ...current, messages: mergeMessages(current.messages, [message]) }
          : current,
      );
    }
    function handleCleaned(cleanup) {
      setThread((current) =>
        current.state === "ready"
          ? {
              ...current,
              messages: current.messages.map((message) =>
                markCleaned(message, cleanup),
              ),
            }
          : current,
      );
    }
    function handleConversation({ contact }) {
      if (contact?.contact_id === contactId) {
        setDetailTick((tick) => tick + 1);
      }
    }
    socket.on("message:new", handleNew);
    socket.on("message:update", handleUpdate);
    socket.on("media:cleaned", handleCleaned);
    socket.on("conversation:update", handleConversation);
    return () => {
      socket.off("message:new", handleNew);
      socket.off("message:update", handleUpdate);
      socket.off("media:cleaned", handleCleaned);
      socket.off("conversation:update", handleConversation);
    };
  }, [socket, contactId]);

  const loadOlder = async () => {
    if (thread.state !== "ready" || !thread.hasMoreBefore || loadingOlder) {
      return;
    }
    setLoadingOlder(true);
    try {
      const data = await fetchMessages(contactId, {
        before: thread.messages[0].id,
      });
      setThread((current) =>
        current.state === "ready"
          ? {
              ...current,
              messages: mergeMessages(current.messages, data.messages),
              hasMoreBefore: data.has_more_before,
            }
          : current,
      );
    } catch {
      // The button stays; pressing it again retries
    } finally {
      setLoadingOlder(false);
    }
  };

  const applyMessage = (message) =>
    setThread((current) =>
      current.state === "ready"
        ? { ...current, messages: mergeMessages(current.messages, [message]) }
        : current,
    );

  return {
    detail,
    messages: thread.messages ?? [],
    view: thread.state,
    error: thread.error ?? null,
    hasMoreBefore: thread.state === "ready" && thread.hasMoreBefore,
    loadingOlder,
    loadOlder,
    applyMessage,
    refreshDetail: () => setDetailTick((tick) => tick + 1),
    retry: () => setAttempt((count) => count + 1),
  };
}
