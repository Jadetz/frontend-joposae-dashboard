import { ATTENTION_LEVELS } from "../../lib/consultationStatus.js";
import Badge from "../Badge.jsx";
import StatusChip from "../StatusChip.jsx";

// One badge per consultation (konsultasi.png): Perlu dicek or Terlambat takes the place of Link
// terkirim once it has waited too long. Every other consultation shows its status.
function ConsultationBadge({ consultation }) {
  const { attention, consultation_status: status } = consultation;
  if (attention === null || !Object.hasOwn(ATTENTION_LEVELS, attention)) {
    return <StatusChip status={status} />;
  }
  const { label, tone } = ATTENTION_LEVELS[attention];
  return <Badge tone={tone}>{label}</Badge>;
}

export default ConsultationBadge;
