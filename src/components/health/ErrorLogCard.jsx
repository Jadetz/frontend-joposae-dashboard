import { useState } from "react";
import { formatDayClock } from "../../lib/formatTime.js";
import {
  ERROR_FILTERS,
  ERROR_LEVELS,
  ERROR_SOURCES,
  ERROR_TITLES,
} from "../../lib/healthLabels.js";
import Card from "../Card.jsx";
import SectionBody from "../SectionBody.jsx";
import SkeletonLines from "../SkeletonLines.jsx";
import ErrorDetailDialog from "./ErrorDetailDialog.jsx";

function LevelChip({ level }) {
  const { label, chipClass } = ERROR_LEVELS[level] ?? {
    label: level,
    chipClass: "bg-neutral-soft ring-neutral-line text-neutral-ink",
  };
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ring-1 ring-inset ${chipClass}`}
    >
      {label}
    </span>
  );
}

// The list per code and source from GET /api/health/errors?hours=24.
// A row opens the detail panel; "Tandai sudah dicek" there works per code (brief, celah 7).
function ErrorList({ errors, onOpen }) {
  const [filterIndex, setFilterIndex] = useState(0);
  const filter = ERROR_FILTERS[filterIndex];
  const visible = filter.field
    ? errors.filter((error) => error[filter.field] === filter.value)
    : errors;
  // Codes, not rows: one critical code with several unchecked rows is one thing to look at
  const criticalOpen = errors.filter(
    (error) => error.level === "critical" && error.unresolved > 0,
  ).length;

  return (
    <div className="flex flex-col gap-4">
      {criticalOpen > 0 && (
        <p
          role="alert"
          className="rounded-xl border border-danger-line bg-danger-soft px-4 py-3 text-sm font-semibold text-danger-title"
        >
          {criticalOpen} jenis error kritis belum dicek.
        </p>
      )}
      <div
        role="group"
        aria-label="Saring error"
        className="inline-flex flex-wrap gap-1 self-start rounded-xl bg-track p-1 inset-shadow-track"
      >
        {ERROR_FILTERS.map((option, index) => (
          <button
            key={option.label}
            type="button"
            aria-pressed={filterIndex === index}
            onClick={() => setFilterIndex(index)}
            className={`min-h-9 rounded-lg px-3 text-sm font-semibold text-navy ${
              filterIndex === index ? "bg-brand" : ""
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
      {visible.length === 0 ? (
        <p className="rounded-lg bg-sunken p-4 text-sm text-muted inset-shadow-sunken">
          {errors.length === 0
            ? "Belum ada error yang tercatat di bot maupun API dalam 24 jam terakhir."
            : "Tidak ada error di saringan ini."}
        </p>
      ) : (
        <div className="-mx-5 overflow-x-auto">
          <table className="w-full min-w-160 text-left text-sm">
            <thead className="text-xs font-bold tracking-widest text-muted uppercase">
              <tr>
                <th className="px-5 py-2">Tingkat</th>
                <th className="px-5 py-2">Kejadian</th>
                <th className="px-5 py-2 text-right">Jumlah</th>
                <th className="px-5 py-2">Terakhir</th>
                <th className="px-5 py-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-divider-soft">
              {visible.map((error) => (
                <tr key={`${error.code}|${error.source}|${error.level}`}>
                  <td className="px-5 py-3">
                    <LevelChip level={error.level} />
                  </td>
                  <td className="px-5 py-3">
                    <button
                      type="button"
                      onClick={() => onOpen(error.code)}
                      className="text-left font-semibold text-heading underline-offset-2 hover:underline"
                    >
                      {ERROR_TITLES[error.code] ?? error.code}
                    </button>
                    <span className="block text-xs text-muted">
                      {ERROR_SOURCES[error.source] ?? error.source} ·{" "}
                      <code className="font-mono">{error.code}</code>
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right font-bold whitespace-nowrap text-heading">
                    {error.count}×
                  </td>
                  <td className="px-5 py-3 whitespace-nowrap text-secondary">
                    {formatDayClock(error.last_seen_at)}
                  </td>
                  <td className="px-5 py-3 text-xs whitespace-nowrap">
                    {error.unresolved > 0 ? (
                      <span className="font-semibold text-danger-ink">
                        {error.unresolved} belum dicek
                      </span>
                    ) : (
                      <span className="text-muted">Sudah dicek</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// "Catatan error 24 jam" with its detail panel. onResolved reloads the list after a code is marked.
function ErrorLogCard({ section, onResolved }) {
  const [openCode, setOpenCode] = useState(null);
  return (
    <Card
      title="Catatan error 24 jam"
      subtitle="Error dari bot dan API, dikelompokkan per jenis"
    >
      <SectionBody
        section={section}
        title="Catatan error"
        skeleton={<SkeletonLines count={5} lineClassName="h-8" />}
      >
        {(data) => <ErrorList errors={data.errors} onOpen={setOpenCode} />}
      </SectionBody>
      {openCode !== null && (
        <ErrorDetailDialog
          code={openCode}
          onClose={() => setOpenCode(null)}
          onResolved={onResolved}
        />
      )}
    </Card>
  );
}

export default ErrorLogCard;
