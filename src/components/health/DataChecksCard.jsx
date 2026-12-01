import Card from "../Card.jsx";
import SectionBody from "../SectionBody.jsx";
import SkeletonLines from "../SkeletonLines.jsx";

// Rows from overview.data_checks (brief, "Data perlu dicek"). The numbers stay plain text:
// the Layanan and FAQ pages that would fix them arrive in stage 4.
const CHECKS = [
  { key: "services_without_faq", label: "Layanan tanpa FAQ" },
  { key: "services_without_summary", label: "Layanan tanpa ringkasan" },
  { key: "faqs_without_service", label: "FAQ umum yang tidak tampil di bot" },
];

function DataChecksCard({ section }) {
  return (
    <Card title="Data perlu dicek">
      <SectionBody
        section={section}
        title="Data perlu dicek"
        skeleton={<SkeletonLines count={4} />}
      >
        {(data) => (
          <ul className="divide-y divide-divider text-sm">
            {/* contacts cannot tell a phone number from a LID until stage 5 adds a marker column */}
            <li className="flex justify-between gap-3 py-2.5 text-muted">
              <span>Kontak tanpa nomor HP (LID)</span>
              <span className="text-xs">Menyusul di tahap 5</span>
            </li>
            {CHECKS.map((check) => {
              const count = data.data_checks[check.key];
              return (
                <li
                  key={check.key}
                  className="flex justify-between gap-3 py-2.5"
                >
                  <span>{check.label}</span>
                  <span
                    className={`font-bold ${count > 0 ? "text-warning-ink" : "text-heading"}`}
                  >
                    {count}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </SectionBody>
    </Card>
  );
}

export default DataChecksCard;
