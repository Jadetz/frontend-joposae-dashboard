import { CONSULTATION_SOURCES } from "../lib/consultationStatus.js";

// Who created a consultation, as a soft chip: it is a label, not a status (index.css).
function SourceLabel({ source }) {
  const label = Object.hasOwn(CONSULTATION_SOURCES, source)
    ? CONSULTATION_SOURCES[source].label
    : source;
  return (
    <span className="inline-flex h-6.5 w-fit shrink-0 items-center rounded-lg bg-neutral-soft px-2.5 text-xs font-semibold whitespace-nowrap text-neutral-ink ring-1 ring-neutral-line ring-inset">
      <span className="sr-only">Sumber: </span>
      {label}
    </span>
  );
}

export default SourceLabel;
