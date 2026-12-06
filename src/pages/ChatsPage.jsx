import { useEffect, useState } from "react";
import ChatView from "../components/chats/ChatView.jsx";
import ContactList from "../components/chats/ContactList.jsx";
import LiveIndicator from "../components/chats/LiveIndicator.jsx";
import { useContactList } from "../hooks/useContactList.js";
import { formatDayHeading } from "../lib/formatTime.js";
import { useLiveSocket } from "../realtime/LiveSocketContext.js";

// Wait this long after the last key before searching, so typing a name sends one request
const SEARCH_DELAY_MS = 300;

// Percakapan (live chat, monitor only). From 1280 px three columns: contacts, chat, detail.
// 1024-1279 px: contacts and chat, detail in a sheet. Below 1024 px two screens: the list, then
// the chat with a back button (percakapan-live.png, percakapan-live-hp.png).
// The open contact lives in state, not in the URL: a URL change would remount the page
// (AppLayout keys the error boundary by location) and throw away the loaded chat.
function ChatsPage() {
  const connection = useLiveSocket();
  const [filter, setFilter] = useState("all");
  const [typed, setTyped] = useState("");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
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
      <header
        className={`flex-wrap items-end justify-between gap-4 ${selected ? "hidden lg:flex" : "flex"}`}
      >
        <div className="min-w-0">
          <p className="text-xs font-bold tracking-widest text-brand-ink uppercase">
            {formatDayHeading(today)} · WIB
          </p>
          <h2 className="mt-1 text-3xl font-extrabold tracking-tight text-heading">
            Live Chat
          </h2>
          <p className="mt-1.5 text-sm text-muted">
            Satu kartu = satu pelanggan. Sesi jadi garis pemisah di dalam chat.
          </p>
        </div>
        <LiveIndicator
          status={connection.status}
          downSince={connection.downSince}
          activeCount={list.counts?.active ?? null}
        />
      </header>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(16rem,20rem)_minmax(0,1fr)] xl:grid-cols-[minmax(17rem,20rem)_minmax(0,1fr)_minmax(15rem,18rem)]">
        <ContactList
          filter={filter}
          onFilter={setFilter}
          typed={typed}
          onType={setTyped}
          list={list}
          selectedId={selectedCard?.contact_id ?? null}
          onSelect={setSelected}
          className={selected ? "hidden lg:flex" : "flex"}
        />
        {selectedCard ? (
          <ChatView
            key={selectedCard.contact_id}
            contactId={selectedCard.contact_id}
            card={selectedCard}
            connection={connection}
            onBack={() => setSelected(null)}
          />
        ) : (
          <p className="hidden min-h-80 items-center justify-center rounded-2xl border border-dashed border-line-dashed p-6 text-center text-sm text-muted lg:flex xl:col-span-2">
            Pilih pelanggan di kiri untuk melihat chat-nya.
          </p>
        )}
      </div>
    </section>
  );
}

export default ChatsPage;
