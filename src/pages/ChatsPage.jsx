import { useEffect, useState } from "react";
import { useLocation } from "react-router";
import ChatView from "../components/chats/ChatView.jsx";
import ContactList from "../components/chats/ContactList.jsx";
import LiveIndicator from "../components/chats/LiveIndicator.jsx";
import PageHeader from "../components/PageHeader.jsx";
import { useContactList } from "../hooks/useContactList.js";
import { formatDayHeading } from "../lib/formatTime.js";
import { useLiveSocket } from "../realtime/LiveSocketContext.js";

// Wait this long after the last key before searching, so typing a name sends one request
const SEARCH_DELAY_MS = 300;
// From 1024 px the contact list and the chat sit side by side at one fixed height, so their
// bottoms line up and each scrolls inside itself. The detail cards follow below both.
const COLUMN_HEIGHT = "lg:h-[calc(100dvh-10rem)] lg:min-h-[34rem]";

// Percakapan (live chat, monitor only). From 1024 px: contacts and chat side by side, the chat
// twice as wide, and the detail cards in a row underneath (Ja's layout, 2026-12-06). Below
// 1024 px two screens: the list, then the chat with a back button and the cards under it.
// The open contact lives in state, not in the URL: a URL change would remount the page
// (AppLayout keys the error boundary by location) and throw away the loaded chat.
// A link from Konsultasi names the contact to open in the history state: the fields the chat header
// needs, without the last session of a real card.
function ChatsPage() {
  const connection = useLiveSocket();
  const [filter, setFilter] = useState("all");
  const [typed, setTyped] = useState("");
  const [search, setSearch] = useState("");
  const location = useLocation();
  const [selected, setSelected] = useState(location.state?.contact ?? null);
  const [today] = useState(() => Date.now());

  useEffect(() => {
    const timer = setTimeout(() => setSearch(typed.trim()), SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [typed]);

  const list = useContactList({ filter, search });
  // The card in the list is kept current by socket events; the clicked copy is the fallback
  const selectedCard =
    list.contacts.find((card) => card.contact_id === selected?.contact_id) ??
    selected;

  return (
    <section className="flex flex-col gap-4">
      <PageHeader
        title="Percakapan"
        note="Tiap kartu mewakili satu pelanggan. Di dalam chat, setiap sesi dipisahkan oleh garis yang mencantumkan nomor sesinya."
        date={{ label: "Hari ini", value: formatDayHeading(today) }}
        aside={
          <LiveIndicator
            status={connection.status}
            downSince={connection.downSince}
            activeCount={list.counts?.active ?? null}
          />
        }
        // On a phone the open chat takes the whole screen
        className={selected ? "max-lg:hidden" : ""}
      />

      <div className="grid gap-4 lg:grid-cols-[minmax(17rem,1fr)_minmax(0,2fr)]">
        <ContactList
          filter={filter}
          onFilter={setFilter}
          typed={typed}
          onType={setTyped}
          list={list}
          selectedId={selectedCard?.contact_id ?? null}
          onSelect={setSelected}
          className={`${COLUMN_HEIGHT} ${selected ? "hidden lg:flex" : "flex"}`}
        />
        {selectedCard ? (
          <ChatView
            key={selectedCard.contact_id}
            contactId={selectedCard.contact_id}
            card={selectedCard}
            connection={connection}
            onBack={() => setSelected(null)}
            columnClassName={COLUMN_HEIGHT}
          />
        ) : (
          <p
            className={`hidden items-center justify-center rounded-2xl border border-dashed border-line-dashed p-6 text-center text-sm text-muted italic lg:flex ${COLUMN_HEIGHT}`}
          >
            Pilih pelanggan di kolom kiri untuk melihat isi chat-nya.
          </p>
        )}
      </div>
    </section>
  );
}

export default ChatsPage;
