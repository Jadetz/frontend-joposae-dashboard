import { ERROR_LEVELS } from "../../lib/healthLabels.js";
import Badge from "../Badge.jsx";

// Error level as a badge, shared by the error list and the error detail panel.
// An unknown level shows its raw value in Badge's soft neutral fallback.
function LevelChip({ level }) {
  const { label, tone } = Object.hasOwn(ERROR_LEVELS, level)
    ? ERROR_LEVELS[level]
    : { label: level, tone: null };
  return <Badge tone={tone}>{label}</Badge>;
}

export default LevelChip;
