import { formatDuration } from "../../lib/formatTime.js";
import { SECONDARY_BUTTON_CLASS } from "../../lib/formStyles.js";
import { WarningIcon } from "../icons.jsx";

// "3 konsultasi perlu dicek, 1 di antaranya sudah terlambat." Nothing when all is well.
// counts and limits come from the server and cover every consultation, whatever the filters show.
// onShow: opens the Belum ada kabar tab; left out while that tab is already open.
function AttentionBanner({ counts, limits, onShow }) {
  const total = counts.check + counts.late;
  if (total === 0) {
    return null;
  }
  return (
    <section
      aria-label="Konsultasi yang perlu dicek"
      className="flex animate-enter flex-wrap items-center justify-between gap-3 rounded-xl border border-warning-line bg-warning-banner px-4 py-3 text-sm text-warning-body"
    >
      <div className="flex min-w-0 flex-1 basis-72 items-start gap-3">
        <WarningIcon className="mt-0.5 size-5" />
        <div>
          <p className="font-bold text-warning-title">
            {counts.check === 0
              ? `${total} konsultasi sudah terlambat dicek.`
              : `${total} konsultasi perlu dicek${
                  counts.late > 0
                    ? `, ${counts.late} di antaranya sudah terlambat`
                    : ""
                }.`}
          </p>
          <p>
            Buka chat-nya di WhatsApp, lalu tandai hasilnya. Batasnya{" "}
            {formatDuration(limits.check_after_minutes)} untuk perlu dicek dan{" "}
            {formatDuration(limits.late_after_minutes)} untuk terlambat.
            Konsultasi yang ditanyakan lagi oleh pelanggan langsung perlu dicek.
          </p>
        </div>
      </div>
      {onShow && (
        <button
          type="button"
          onClick={onShow}
          className={SECONDARY_BUTTON_CLASS}
        >
          Lihat dari yang paling lama
        </button>
      )}
    </section>
  );
}

export default AttentionBanner;
