import { createChatLink } from "../api/consultations.js";

// The only address this may open. The URL comes from our own API, but it is about to decide where
// a browser tab goes, so anything else is refused.
const WHATSAPP_PREFIX = "https://wa.me/";

// Opens the customer's WhatsApp chat in a new tab. kind: "open" or "greet".
// The tab is opened before the request: browsers block a tab that opens later than the click.
// Throws when the tab is blocked or the link cannot be made; the empty tab is closed again.
export async function openChat(consultationId, kind) {
  const tab = window.open("", "_blank");
  if (tab === null) {
    throw new Error(
      "Browser memblokir tab baru. Izinkan pop-up untuk dashboard ini, lalu coba lagi.",
    );
  }
  // The chat page must not be able to reach back into the dashboard
  tab.opener = null;
  try {
    const { url } = await createChatLink(consultationId, kind);
    if (!url.startsWith(WHATSAPP_PREFIX)) {
      throw new Error("Tautan chat dari server tidak dikenali.");
    }
    tab.location.replace(url);
  } catch (error) {
    tab.close();
    throw error;
  }
}
