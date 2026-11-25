import mascotHeadSmiling from "../assets/mascot/mascot-head-smiling.svg";

// The three dots in the speech bubble; each one pulses a little later than the one before.
const DOTS = [0, 1, 2];

// Full screen while /me checks the session: at startup and after "Coba lagi" (memuat-sesi.png).
function SessionCheckScreen() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-page px-6 text-center">
      <div className="relative">
        <div className="flex size-41.5 items-center justify-center rounded-full bg-white shadow-card">
          <img src={mascotHeadSmiling} alt="" className="w-30" />
        </div>
        <div
          aria-hidden="true"
          className="absolute top-4 -right-15 flex h-8 items-center gap-1.5 rounded-full bg-white px-4 shadow-card"
        >
          {DOTS.map((dot) => (
            <span
              key={dot}
              style={{ animationDelay: `${dot * 300}ms` }}
              className="size-1.5 animate-pulse rounded-full bg-navy motion-reduce:animate-none"
            />
          ))}
        </div>
      </div>
      <div role="status">
        <p className="text-base font-bold text-heading">Memeriksa sesi…</p>
        <p className="mt-1 text-sm text-muted">
          Sekedhap, Mas Jopo lagi ngecek akun Panjenengan.
        </p>
      </div>
    </main>
  );
}

export default SessionCheckScreen;
