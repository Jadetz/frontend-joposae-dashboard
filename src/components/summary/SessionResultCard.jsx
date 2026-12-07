import Card from "../Card.jsx";
import SectionBody from "../SectionBody.jsx";
import Skeleton from "../Skeleton.jsx";
import SkeletonLines from "../SkeletonLines.jsx";
import LastScreensList from "./LastScreensList.jsx";
import SessionOutcomeDonut from "./SessionOutcomeDonut.jsx";

const titleFor = (summaryData) =>
  summaryData
    ? `Hasil ${summaryData.conversations.finished} sesi yang sudah ditutup`
    : "Hasil sesi yang sudah ditutup";

const subtitleFor = (summaryData) =>
  summaryData
    ? `${summaryData.conversations.active} sesi yang masih berjalan belum dihitung`
    : "Sesi yang masih berjalan belum dihitung";

const screensSubtitle = (screensData) => {
  if (!screensData) {
    return "Sesi yang selesai di bot, diurutkan dari yang terbanyak";
  }
  const total = screensData.screens.reduce(
    (sum, screen) => sum + screen.count,
    0,
  );
  return `Dari ${total} sesi yang selesai di bot, diurutkan dari yang terbanyak`;
};

// Top right card of Ringkasan: the donut from /summary (a bar in ringkasan.png), then "Layar terakhir sebelum pergi"
// from /last-screens. Two requests, so each half fails and reloads on its own.
function SessionResultCard({ summary, screens }) {
  return (
    <Card title={titleFor(summary.data)} subtitle={subtitleFor(summary.data)}>
      <SectionBody
        section={summary}
        title="Hasil sesi"
        skeleton={<Skeleton className="h-40 w-full" />}
      >
        {(data) => <SessionOutcomeDonut conversations={data.conversations} />}
      </SectionBody>

      <div className="mt-5 border-t border-divider pt-5">
        <h4 className="text-base font-bold text-heading">
          Layar terakhir sebelum pergi
        </h4>
        <p className="mt-0.5 mb-4 text-sm text-muted italic">
          {screensSubtitle(screens.data)}
        </p>
        <SectionBody
          section={screens}
          title="Layar terakhir"
          skeleton={<SkeletonLines count={4} lineClassName="h-6" />}
        >
          {(data) => <LastScreensList screens={data.screens} />}
        </SectionBody>
      </div>
    </Card>
  );
}

export default SessionResultCard;
