import { useState } from "react";
import { formatBytes } from "../../lib/formatBytes.js";
import { DANGER_BUTTON_CLASS } from "../../lib/formStyles.js";
import { formatDayClock } from "../../lib/formatTime.js";
import Badge from "../Badge.jsx";
import Card from "../Card.jsx";
import { TrashIcon } from "../icons.jsx";
import SectionBody from "../SectionBody.jsx";
import SkeletonLines from "../SkeletonLines.jsx";
import MediaCleanupDialog from "./MediaCleanupDialog.jsx";

// Why a customer's file was not kept. Keys of last_7_days (kontrak tahap 5 section 4).
const NOT_STORED = [
  { key: "failed", label: "Gagal diunduh · 7 hari" },
  { key: "too_large", label: "Tidak disimpan, terlalu besar · 7 hari" },
  { key: "over_quota", label: "Tidak disimpan, lewat kuota harian · 7 hari" },
  {
    key: "skipped_low_disk",
    label: "Tidak disimpan, disk hampir penuh · 7 hari",
  },
];

// "12 file" with a space that never breaks: on a phone the number must not lose its word.
const fileCount = (count) => `${count}\u00a0file`;

function LegendItem({ colorClass, label, bytes }) {
  return (
    <li className="flex items-center gap-2">
      <span aria-hidden="true" className={`size-3 rounded-sm ${colorClass}`} />
      {label} {formatBytes(bytes)}
    </li>
  );
}

// The whole disk as one bar: customer media, everything else on it, and what is free.
// The legend says the same in words, so the bar itself is hidden from screen readers.
function DiskBar({ media }) {
  const total = media.disk_total_bytes;
  const other = Math.max(total - media.disk_free_bytes - media.stored_bytes, 0);
  const share = (bytes) => ({ width: `${(bytes / total) * 100}%` });
  return (
    <div className="flex flex-col gap-3">
      <div
        aria-hidden="true"
        className="flex h-3.5 overflow-hidden rounded-full bg-track"
      >
        {/* A few MB on a big disk is less than a pixel; min-w-1 keeps it visible */}
        <div
          className={`bg-chart-resolved ${media.stored_bytes > 0 ? "min-w-1" : ""}`}
          style={share(media.stored_bytes)}
        />
        <div className="bg-line-stronger" style={share(other)} />
      </div>
      <ul className="flex flex-wrap gap-x-5 gap-y-1.5 text-sm">
        <LegendItem
          colorClass="bg-chart-resolved"
          label="Media"
          bytes={media.stored_bytes}
        />
        <LegendItem
          colorClass="bg-line-stronger"
          label="Lainnya"
          bytes={other}
        />
        <LegendItem
          colorClass="bg-track ring-1 ring-line-strong ring-inset"
          label="Sisa"
          bytes={media.disk_free_bytes}
        />
      </ul>
    </div>
  );
}

function StorageRow({ label, marked = false, children }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-muted">{label}</dt>
      <dd
        className={`text-right font-bold ${marked ? "text-warning-ink" : "text-heading"}`}
      >
        {children}
      </dd>
    </div>
  );
}

function StorageBody({ media, onCleanup }) {
  const last = media.last_cleanup;
  return (
    <div className="flex flex-col gap-4">
      <DiskBar media={media} />
      <dl className="flex flex-col gap-2 border-t border-divider pt-4 text-sm">
        <StorageRow label="File tersimpan">
          {fileCount(media.stored_count)}
        </StorageRow>
        <StorageRow label="Peringatan muncul kalau sisa di bawah">
          {media.warn_free_percent}%
        </StorageRow>
        {NOT_STORED.map(({ key, label }) => (
          <StorageRow
            key={key}
            label={label}
            marked={media.last_7_days[key] > 0}
          >
            {fileCount(media.last_7_days[key])}
          </StorageRow>
        ))}
        <StorageRow label="Terakhir dihapus">
          {last === null
            ? "Belum pernah"
            : `${last.by.name ?? "Admin"} · ${fileCount(last.file_count)} · ${formatDayClock(last.at)}`}
        </StorageRow>
      </dl>
      <button
        type="button"
        onClick={onCleanup}
        disabled={media.stored_count === 0}
        className={`${DANGER_BUTTON_CLASS} gap-2 sm:self-start`}
      >
        <TrashIcon />
        Hapus file lama
      </button>
    </div>
  );
}

// Penyimpanan media (kesehatan.png). onDeleted lets the page load the numbers again.
function MediaStorageCard({ section, onDeleted }) {
  const [cleanupOpen, setCleanupOpen] = useState(false);
  const media = section.data;
  const low = media !== null && media.free_percent < media.warn_free_percent;
  return (
    <Card
      title="Penyimpanan media"
      subtitle="Foto, stiker, video, voice note, dan dokumen dari pelanggan"
      action={
        media !== null && (
          <Badge tone={low ? "warning" : "success"}>
            {low ? "Hampir penuh" : "Aman"}
          </Badge>
        )
      }
    >
      <SectionBody
        section={section}
        title="Penyimpanan media"
        skeleton={<SkeletonLines count={6} />}
      >
        {(data) => (
          <StorageBody media={data} onCleanup={() => setCleanupOpen(true)} />
        )}
      </SectionBody>
      {cleanupOpen && (
        <MediaCleanupDialog
          onClose={() => setCleanupOpen(false)}
          onDeleted={onDeleted}
        />
      )}
    </Card>
  );
}

export default MediaStorageCard;
