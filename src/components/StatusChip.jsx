import { CONSULTATION_STATUSES } from "../lib/consultationStatus.js";
import Badge from "./Badge.jsx";

// Consultation status as a badge. A status this dashboard does not know yet shows its raw value
// in Badge's soft neutral fallback. Object.hasOwn keeps "constructor" and the like out.
function StatusChip({ status }) {
  const known = Object.hasOwn(CONSULTATION_STATUSES, status);
  const { label, tone } = known
    ? CONSULTATION_STATUSES[status]
    : { label: status, tone: null };
  return <Badge tone={tone}>{label}</Badge>;
}

export default StatusChip;
