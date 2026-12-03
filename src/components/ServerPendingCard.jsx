// TEMPORARY (stage 4), with src/api/stage4.js: shown while the server endpoint of this page
// is still being written. Dashed and dimmed like ComingSoonCard, so it reads as "not yet",
// not as "broken". Remove once every stage-4 endpoint is merged.
function ServerPendingCard({ title, description }) {
  return (
    <section
      role="status"
      className="flex flex-col gap-1.5 rounded-2xl border border-dashed border-line-dashed bg-sunken p-5"
    >
      <h3 className="text-base font-bold text-muted">{title}</h3>
      <p className="text-sm text-muted">{description}</p>
      <p className="text-sm font-semibold text-muted">
        Fitur ini menunggu server tahap 4.
      </p>
    </section>
  );
}

export default ServerPendingCard;
