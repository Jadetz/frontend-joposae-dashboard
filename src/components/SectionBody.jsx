import SectionError from "./SectionError.jsx";

// Shows one part of a page in the state useSectionData reports:
// nothing for the first 300 ms, then the skeleton, then the error card or children(data).
// While a reload runs, the old content stays, dimmed and marked aria-busy.
function SectionBody({ section, title, skeleton, compact = false, children }) {
  if (section.view === "waiting") {
    return null;
  }
  if (section.view === "skeleton") {
    return (
      <div role="status">
        <span className="sr-only">Memuat {title.toLowerCase()}…</span>
        {skeleton}
      </div>
    );
  }
  if (section.view === "failed") {
    return (
      <SectionError
        title={title}
        error={section.error}
        onRetry={section.retry}
        compact={compact}
      />
    );
  }
  return (
    <div
      aria-busy={section.busy}
      className={`transition-opacity motion-reduce:transition-none ${
        section.dimmed ? "opacity-55" : ""
      }`}
    >
      {children(section.data)}
    </div>
  );
}

export default SectionBody;
