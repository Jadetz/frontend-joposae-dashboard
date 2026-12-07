import { useEffect, useState } from "react";
import { fetchChats, searchChats } from "../api/chats.js";
import { useLiveSocket } from "../realtime/LiveSocketContext.js";
import { useLiveRefresh } from "./useLiveRefresh.js";

// The contact column of Percakapan: one page of cards (or search results), more pages on request,
// and cards kept current by socket events without asking the API for every message.
//
// search: the trimmed search text; 2 characters or more switches from the list to search results.
// Returns { view, contacts, counts, hasMore, loadingMore, loadMore, error, loadedAt, retry }.

const COUNTS_REFRESH_GAP_MS = 2000;
export const SEARCH_MIN_LENGTH = 2;

const matchesFilter = (card, filter) =>
  filter === "all" ||
  (filter === "active" && card.is_active) ||
  (filter === "handed_off" && card.last_session.handed_off);

// Newest activity first, then the higher contact id: the same order as the API
const comesBefore = (a, b) => {
  const timeA = new Date(a.last_session.last_activity_at).getTime();
  const timeB = new Date(b.last_session.last_activity_at).getTime();
  return timeA === timeB ? a.contact_id > b.contact_id : timeA > timeB;
};

export function useContactList({ filter, search }) {
  const { socket, syncTick } = useLiveSocket();
  const searching = search.length >= SEARCH_MIN_LENGTH;
  // A result belongs to the filter or search it was asked for. When those change, the old
  // result is simply not shown, so nothing has to be reset by hand.
  const requestKey = searching ? `search:${search}` : `filter:${filter}`;
  const [result, setResult] = useState({ key: null, counts: null });
  const [attempt, setAttempt] = useState(0);
  const [loadingMore, setLoadingMore] = useState(false);
  const countsTick = useLiveRefresh(
    "conversation:update",
    COUNTS_REFRESH_GAP_MS,
  );

  // First page, or search results. Runs again after a reconnect (syncTick) and on retry.
  useEffect(() => {
    const controller = new AbortController();
    const request = searching
      ? searchChats(search, controller.signal)
      : fetchChats({ filter, cursor: null }, controller.signal);
    request
      .then((data) =>
        setResult((previous) => ({
          key: requestKey,
          state: "ready",
          contacts: data.contacts,
          // Search results come without counts; the last ones are still right
          counts: data.counts ?? previous.counts,
          nextCursor: data.next_cursor ?? null,
          loadedAt: Date.now(),
        })),
      )
      .catch((error) => {
        if (!controller.signal.aborted) {
          setResult((previous) => ({
            key: requestKey,
            state: "failed",
            error,
            counts: previous.counts,
          }));
        }
      });
    return () => controller.abort();
  }, [requestKey, searching, search, filter, syncTick, attempt]);

  // The tab numbers after a session started, closed or was handed off. Only counts are taken,
  // so the cards the admin already scrolled through stay where they are.
  useEffect(() => {
    if (countsTick === 0 || searching) {
      return;
    }
    const controller = new AbortController();
    fetchChats({ filter, cursor: null }, controller.signal)
      .then((data) =>
        setResult((current) =>
          current.state === "ready"
            ? { ...current, counts: data.counts }
            : current,
        ),
      )
      .catch(() => {
        // Old numbers stay; the next event or reconnect asks again
      });
    return () => controller.abort();
  }, [countsTick, searching, filter]);

  // A card from a socket event replaces the old one. In the list it moves to its place by time,
  // or leaves when it no longer fits the tab. A card older than the last loaded one is left for
  // "Muat lagi", so the list never skips or repeats. Search results only update in place.
  useEffect(() => {
    function placeCard(card) {
      setResult((current) => {
        if (current.state !== "ready" || card === null) {
          return current;
        }
        const others = current.contacts.filter(
          (contact) => contact.contact_id !== card.contact_id,
        );
        if (searching) {
          const wasShown = others.length !== current.contacts.length;
          return wasShown
            ? {
                ...current,
                contacts: current.contacts.map((contact) =>
                  contact.contact_id === card.contact_id ? card : contact,
                ),
              }
            : current;
        }
        if (!matchesFilter(card, filter)) {
          return { ...current, contacts: others };
        }
        const position = others.findIndex((contact) =>
          comesBefore(card, contact),
        );
        if (position === -1 && current.nextCursor !== null) {
          return { ...current, contacts: others };
        }
        const at = position === -1 ? others.length : position;
        return {
          ...current,
          contacts: [...others.slice(0, at), card, ...others.slice(at)],
        };
      });
    }
    // message:new and conversation:update both carry the contact's fresh card
    const handleEvent = ({ contact }) => placeCard(contact);
    socket.on("message:new", handleEvent);
    socket.on("conversation:update", handleEvent);
    return () => {
      socket.off("message:new", handleEvent);
      socket.off("conversation:update", handleEvent);
    };
  }, [socket, searching, filter]);

  const current = result.key === requestKey ? result : { state: "loading" };

  const loadMore = async () => {
    if (
      current.state !== "ready" ||
      current.nextCursor === null ||
      loadingMore
    ) {
      return;
    }
    setLoadingMore(true);
    try {
      const data = await fetchChats({ filter, cursor: current.nextCursor });
      setResult((latest) => {
        if (latest.key !== requestKey || latest.state !== "ready") {
          return latest;
        }
        const shown = new Set(
          latest.contacts.map((contact) => contact.contact_id),
        );
        return {
          ...latest,
          contacts: [
            ...latest.contacts,
            ...data.contacts.filter(
              (contact) => !shown.has(contact.contact_id),
            ),
          ],
          nextCursor: data.next_cursor,
        };
      });
    } catch {
      // The button stays; pressing it again retries
    } finally {
      setLoadingMore(false);
    }
  };

  return {
    view: current.state,
    contacts: current.contacts ?? [],
    // From the last answer, whatever tab it was for: the counts cover all tabs, and letting them
    // disappear during a tab change makes the tabs and the page header jump
    counts: result.counts,
    hasMore: current.state === "ready" && Boolean(current.nextCursor),
    loadingMore,
    loadMore,
    error: current.error ?? null,
    loadedAt: current.loadedAt ?? null,
    retry: () => setAttempt((count) => count + 1),
  };
}
