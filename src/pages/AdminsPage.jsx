import { useState } from "react";
import { fetchAdmins } from "../api/admins.js";
import { SERVER_NOT_READY } from "../api/stage4.js";
import { useAuth } from "../auth/AuthContext.js";
import Card from "../components/Card.jsx";
import PageHeader from "../components/PageHeader.jsx";
import SectionBody from "../components/SectionBody.jsx";
import ServerPendingCard from "../components/ServerPendingCard.jsx";
import SkeletonLines from "../components/SkeletonLines.jsx";
import AdminList from "../components/admins/AdminList.jsx";
import InviteAdminForm from "../components/admins/InviteAdminForm.jsx";
import { useSectionData } from "../hooks/useSectionData.js";

// Fixed facts about access, shown under the invite form (kelola-admin.png, "Keamanan").
const SECURITY_NOTES = [
  {
    title: "Batasan domain",
    text: "Diatur engineer di server (ALLOWED_GOOGLE_DOMAIN dan ALLOW_GMAIL_ACCOUNTS). Email di luar aturan itu tidak bisa masuk walau sudah ditambahkan.",
  },
  {
    title: "Cabut akses",
    text: "Langsung mengakhiri semua sesi orang tersebut.",
  },
  {
    title: "Cara masuk",
    text: "Akun Google, tanpa password di dashboard.",
  },
];

// Kelola admin (kelola-admin.png). Owner only: RequireOwner keeps engineers out of the page,
// and the server answers 403 to anyone else who calls /api/admins.
function AdminsPage() {
  const { admin: me } = useAuth();
  const [reloadCount, setReloadCount] = useState(0);
  const admins = useSectionData(fetchAdmins, null, reloadCount);
  const reload = () => setReloadCount((count) => count + 1);
  const notReady = admins.error?.code === SERVER_NOT_READY;

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        eyebrow="Pengaturan"
        title="Kelola admin"
        note="Hanya owner yang bisa membuka halaman ini."
        busy={admins.busy}
        onReload={reload}
      />

      {notReady ? (
        <ServerPendingCard
          title="Daftar dan undangan admin"
          description="Undang admin baru, cabut akses, dan batalkan undangan yang belum dipakai."
        />
      ) : (
        <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
          <section className="overflow-hidden rounded-2xl border border-line border-b-line-strong bg-card shadow-card">
            <header className="flex items-baseline justify-between gap-2 border-b border-divider px-5 py-4">
              <h3 className="text-base font-bold text-heading">Daftar admin</h3>
              {admins.data && (
                <span className="text-sm text-muted">
                  {admins.data.length} akun
                </span>
              )}
            </header>
            <SectionBody
              section={admins}
              title="Daftar admin"
              skeleton={
                <div className="p-5">
                  <SkeletonLines count={3} lineClassName="h-14" />
                </div>
              }
            >
              {(data) => (
                <AdminList admins={data} myId={me.id} onChanged={reload} />
              )}
            </SectionBody>
          </section>

          <div className="flex flex-col gap-5">
            <Card title="Undang admin">
              <InviteAdminForm onInvited={reload} />
            </Card>
            <section className="flex flex-col gap-4 rounded-2xl border border-line bg-sunken p-5">
              <h3 className="text-base font-bold text-heading">Keamanan</h3>
              {SECURITY_NOTES.map((note) => (
                <div key={note.title} className="flex flex-col gap-0.5">
                  <p className="text-sm font-semibold text-heading">
                    {note.title}
                  </p>
                  <p className="text-sm text-muted">{note.text}</p>
                </div>
              ))}
            </section>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminsPage;
