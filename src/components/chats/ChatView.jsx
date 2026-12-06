import { useState } from "react";
import { useChatThread } from "../../hooks/useChatThread.js";
import ChatThread from "./ChatThread.jsx";
import ContactDetailPanel from "./ContactDetailPanel.jsx";
import DetailSheet from "./DetailSheet.jsx";

// The open chat: the middle column plus the detail panel (third column from 1280 px, a sheet
// below that). Mounted with key={contactId}, so another contact starts from a clean state.
// card: the contact card from the list, shown in the header until the detail arrives.
function ChatView({ contactId, card, connection, onBack }) {
  const thread = useChatThread(contactId);
  const [sheetOpen, setSheetOpen] = useState(false);
  const contact = thread.detail?.contact ?? card;
  const sessionStatus =
    thread.detail?.sessions[0]?.status ?? card?.last_session.status;

  return (
    <>
      <ChatThread
        contact={contact}
        sessionStatus={sessionStatus}
        thread={thread}
        connection={connection}
        onBack={onBack}
        onOpenDetail={() => setSheetOpen(true)}
      />
      <aside
        aria-label="Detail sesi"
        className="hidden min-w-0 self-start rounded-2xl border border-line border-b-line-strong bg-card p-5 shadow-card xl:block"
      >
        <ContactDetailPanel detail={thread.detail} />
      </aside>
      <DetailSheet open={sheetOpen} onClose={() => setSheetOpen(false)}>
        <ContactDetailPanel detail={thread.detail} />
      </DetailSheet>
    </>
  );
}

export default ChatView;
