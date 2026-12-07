import { useState } from "react";
import { fetchUnansweredQuestions } from "../../api/faqs.js";
import { PERIODS } from "../../api/stats.js";
import { useSectionData } from "../../hooks/useSectionData.js";
import { SECONDARY_BUTTON_CLASS } from "../../lib/formStyles.js";
import { formatDayClock } from "../../lib/formatTime.js";
import Card from "../Card.jsx";
import SectionBody from "../SectionBody.jsx";
import SkeletonLines from "../SkeletonLines.jsx";
import PeriodPicker from "../summary/PeriodPicker.jsx";

// One day is too short to see what keeps coming back, and the API does not offer it
const UNANSWERED_PERIODS = PERIODS.filter((period) => period.value !== "today");
const PREVIEW_COUNT = 5;

function QuestionRows({ questions, onMakeFaq }) {
  const [showAll, setShowAll] = useState(false);
  if (questions.length === 0) {
    return (
      <p className="rounded-lg bg-sunken p-4 text-sm text-muted inset-shadow-sunken">
        Tidak ada pertanyaan yang belum terjawab pada periode ini.
      </p>
    );
  }
  const hidden = questions.length - PREVIEW_COUNT;
  return (
    <>
      <ul className="divide-y divide-divider">
        {(showAll ? questions : questions.slice(0, PREVIEW_COUNT)).map(
          (question) => (
            <li
              key={`${question.last_asked_at}|${question.text}`}
              className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3"
            >
              <div className="min-w-0 flex-1 basis-60">
                {/* Typed by a customer: printed as text, and one long word may not stretch the card */}
                <p className="font-semibold wrap-anywhere text-heading">
                  {question.text}
                </p>
                <p className="text-sm text-muted">
                  {question.count} kali · terakhir{" "}
                  {formatDayClock(question.last_asked_at)}
                </p>
              </div>
              <button
                type="button"
                aria-label={`Jadikan FAQ: ${question.text}`}
                onClick={() => onMakeFaq(question.text)}
                className={SECONDARY_BUTTON_CLASS}
              >
                Jadikan FAQ
              </button>
            </li>
          ),
        )}
      </ul>
      {hidden > 0 && (
        <button
          type="button"
          aria-expanded={showAll}
          onClick={() => setShowAll((current) => !current)}
          className={`${SECONDARY_BUTTON_CLASS} mt-3 w-full`}
        >
          {showAll
            ? "Tampilkan lebih sedikit"
            : `Lihat selengkapnya (${hidden} pertanyaan lagi)`}
        </button>
      )}
    </>
  );
}

// "Pertanyaan belum terjawab": what customers asked when the bot had to say it is not in the list,
// as material for new FAQs. reloadCount: the page's Muat ulang.
// onMakeFaq(text) opens the form with that question; the admin still writes the answer.
function UnansweredCard({ reloadCount, onMakeFaq }) {
  const [period, setPeriod] = useState("7d");
  const questions = useSectionData(
    fetchUnansweredQuestions,
    period,
    reloadCount,
  );
  return (
    <Card
      title="Pertanyaan belum terjawab"
      subtitle="Pertanyaan pelanggan yang belum ada jawabannya di bot, diurutkan dari yang paling sering. Yang sudah dijadikan FAQ tetap tampil sampai periodenya lewat."
      action={
        <PeriodPicker
          periods={UNANSWERED_PERIODS}
          value={period}
          onChange={setPeriod}
        />
      }
    >
      <SectionBody
        section={questions}
        title="Pertanyaan belum terjawab"
        skeleton={<SkeletonLines count={3} lineClassName="h-10" />}
      >
        {(data) => <QuestionRows questions={data} onMakeFaq={onMakeFaq} />}
      </SectionBody>
    </Card>
  );
}

export default UnansweredCard;
