import { useState } from "react";
import { mediaUrl } from "../../api/media.js";
import { formatBytes, MEDIA_NAMES } from "../../lib/chatLabels.js";

// A stored file inside its bubble (brief tahap 5 section 6): photo and sticker as an image,
// video and audio with the browser's own controls, a document as a download link. Every file
// comes from GET /api/media/:id, which checks the login and sends the safety headers
// (KEPUTUSAN 29); documents always download, they never open in the dashboard.
function MediaView({ message }) {
  const [broken, setBroken] = useState(false);
  const url = mediaUrl(message.id);
  const type = message.message_type;

  // Deleted by another admin a moment ago, or missing on disk: a note instead of a broken image
  if (broken) {
    return (
      <span className="block font-semibold text-secondary">
        [{MEDIA_NAMES[type]} tidak bisa dimuat]
      </span>
    );
  }
  if (type === "image" || type === "sticker") {
    return (
      <img
        src={url}
        alt={type === "image" ? "Foto dari pelanggan" : "Stiker dari pelanggan"}
        loading="lazy"
        onError={() => setBroken(true)}
        className={`block max-w-full rounded-lg bg-skeleton ${
          type === "image" ? "max-h-72" : "max-h-36"
        }`}
      />
    );
  }
  if (type === "video") {
    return (
      <video
        src={url}
        controls
        preload="metadata"
        onError={() => setBroken(true)}
        className="block max-h-72 max-w-full rounded-lg bg-navy"
      />
    );
  }
  if (type === "audio" || type === "voice_note") {
    return (
      <audio
        src={url}
        controls
        preload="none"
        onError={() => setBroken(true)}
        className="block w-64 max-w-full"
      />
    );
  }
  // Document. The name was written by the customer; React prints it as text.
  const size = formatBytes(message.media.size_bytes);
  return (
    <a
      href={url}
      download
      className="flex items-center gap-2.5 rounded-xl bg-sunken px-3 py-2.5 text-link no-underline ring-1 ring-line ring-inset hover:text-navy"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-5 shrink-0"
      >
        <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
        <path d="M14 3v5h5M12 12v6M9 15l3 3 3-3" />
      </svg>
      <span className="flex min-w-0 flex-col">
        <span className="truncate font-semibold">
          {message.media.file_name ?? "Dokumen"}
        </span>
        <span className="text-xs text-muted">
          {size ? `Unduh · ${size}` : "Unduh"}
        </span>
      </span>
    </a>
  );
}

export default MediaView;
