import { apiDelete, apiGet, apiPost } from "./client.js";
import { requireStage4 } from "./stage4.js";

// Kelola admin endpoints (MD/kontrak-api-tahap-4.md section 6). The server only lets an owner in;
// hiding the page from engineers is just display.

export const fetchAdmins = (signal) =>
  requireStage4(apiGet("/api/admins", { signal }), Array.isArray);

// role: "owner" or "engineer". The server lowercases the email and checks the domain rule.
export const inviteAdmin = (email, role) =>
  apiPost("/api/admins", { email, role });

// Ends every session of that admin at once.
export const revokeAdmin = (id) => apiPost(`/api/admins/${Number(id)}/revoke`);

// Only for someone who never signed in (Batalkan).
export const cancelInvitation = (id) => apiDelete(`/api/admins/${Number(id)}`);
