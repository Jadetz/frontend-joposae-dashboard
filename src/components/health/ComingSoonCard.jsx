// A Kesehatan card whose data arrives in a later stage: dimmed, dashed border, no numbers
// (brief, "Kartu yang butuh data tahap lain").
function ComingSoonCard({ title, stage, description, className = "" }) {
  return (
    <section
      className={`flex flex-col gap-1.5 rounded-2xl border border-dashed border-line-dashed bg-sunken p-5 ${className}`}
    >
      <h3 className="text-base font-bold text-muted">{title}</h3>
      {description && <p className="text-sm text-muted">{description}</p>}
      <p className="text-sm font-semibold text-muted">
        Menyusul di tahap {stage}
      </p>
    </section>
  );
}

export default ComingSoonCard;
