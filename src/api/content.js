import { apiGet, apiPost } from "./client.js";

// Content history (MD/kontrak-api-tahap-4.md section 4). entity is "faq" or "service".
// Only these two words reach the URL, so nothing else can be put into the path.
const ENTITIES = ["faq", "service"];

const checkEntity = (entity) => {
  if (!ENTITIES.includes(entity)) {
    throw new Error(`Unknown content entity: ${entity}`);
  }
  return entity;
};

// The "Perubahan 7 hari terakhir" feed, newest first.
export const fetchContentChanges = (signal, entity) =>
  apiGet(`/api/content/changes?entity=${checkEntity(entity)}&days=7`, {
    signal,
  });

// The timeline of one FAQ or service, newest first, each event with its field changes.
export const fetchRevisions = (entity, id, signal) =>
  apiGet(`/api/content/${checkEntity(entity)}/${Number(id)}/revisions`, {
    signal,
  });

// The admin has seen this page's changes: the "Baru" pills of others' edits go away next time.
export const markContentSeen = (entity) =>
  apiPost("/api/content/seen", { entity: checkEntity(entity) });
