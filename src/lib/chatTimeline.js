import { isOtherWibDay } from "./formatTime.js";

// Turns a contact's messages (oldest first) into the rows the chat draws, in order:
//   { kind: "day", key, time }                        a new WIB day
//   { kind: "start", key, session, sessionId }         a session begins (session may be undefined)
//   { kind: "message", key, message, replyFailed }     one bubble
//   { kind: "end", key, session }                      a session ended
// sessions: detail.sessions from the API (may be null while it loads, and holds at most 50).
// hasMoreBefore: older messages exist, so the first loaded message may sit in the middle of its
// session; its start line waits until the older page arrives instead of being drawn too early.
export function buildTimeline(messages, sessions, hasMoreBefore) {
  const sessionById = new Map(
    (sessions ?? []).map((session) => [session.id, session]),
  );
  const replyFailedIds = findFailedReplies(messages);
  const rows = [];

  const closeSession = (sessionId) => {
    const session = sessionById.get(sessionId);
    if (session && session.status !== "active" && session.ended_at) {
      rows.push({ kind: "end", key: `end-${sessionId}`, session });
    }
  };

  let previous = null;
  for (const message of messages) {
    const newSession = previous?.conversation_id !== message.conversation_id;
    if (previous && newSession) {
      closeSession(previous.conversation_id);
    }
    if (!previous || isOtherWibDay(previous.created_at, message.created_at)) {
      rows.push({
        kind: "day",
        key: `day-${message.id}`,
        time: message.created_at,
      });
    }
    if (newSession && (previous || !hasMoreBefore)) {
      rows.push({
        kind: "start",
        key: `start-${message.conversation_id}`,
        sessionId: message.conversation_id,
        session: sessionById.get(message.conversation_id),
      });
    }
    rows.push({
      kind: "message",
      key: `message-${message.id}`,
      message,
      replyFailed: replyFailedIds.has(message.id),
    });
    previous = message;
  }
  if (previous) {
    closeSession(previous.conversation_id);
  }
  return rows;
}

// "Balasan bot gagal terkirim" goes on the customer message that the failed reply answered: the
// nearest inbound message before an outbound one with send_status "failed", in the same session.
function findFailedReplies(messages) {
  const ids = new Set();
  let lastInbound = null;
  for (const message of messages) {
    if (message.direction === "inbound") {
      lastInbound = message;
    } else if (
      message.send_status === "failed" &&
      lastInbound?.conversation_id === message.conversation_id
    ) {
      ids.add(lastInbound.id);
    }
  }
  return ids;
}
