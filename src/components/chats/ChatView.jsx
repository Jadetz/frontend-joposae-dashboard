import { useChatThread } from "../../hooks/useChatThread.js";
import ChatThread from "./ChatThread.jsx";
import ContactDetailPanel from "./ContactDetailPanel.jsx";

// The open chat: the chat column next to the contact list, and under both of them the detail
// cards (session, history, consultations). Mounted with key={contactId}, so another contact
// starts from a clean state. card: the contact card from the list, shown until the detail arrives.
// columnClassName: the shared height of the two top columns, set by ChatsPage.
function ChatView({ contactId, card, connection, onBack, columnClassName }) {
  const thread = useChatThread(contactId);
  const contact = thread.detail?.contact ?? card;
  const sessionStatus =
    thread.detail?.sessions[0]?.status ?? card?.last_session?.status;

  return (
    <>
      <ChatThread
        contact={contact}
        sessionStatus={sessionStatus}
        thread={thread}
        connection={connection}
        onBack={onBack}
        className={columnClassName}
      />
      <section aria-label="Detail sesi" className="min-w-0 lg:col-span-2">
        <ContactDetailPanel
          detail={thread.detail}
          onConsultationCreated={thread.refreshDetail}
        />
      </section>
    </>
  );
}

export default ChatView;
