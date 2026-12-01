import { useEffect, useRef, useState } from "react";
import {
  formatDayLabel,
  formatDayName,
  formatShortDay,
  formatWeekday,
} from "../../lib/formatTime.js";
import Card from "../Card.jsx";
import SectionBody from "../SectionBody.jsx";
import Skeleton from "../Skeleton.jsx";

// The three statuses of a day, in the order of the bars and the legend (ringkasan.png).
// Colors are the chart tokens of index.css.
const SERIES = [
  {
    key: "closed",
    label: "selesai di bot",
    column: "Selesai di bot",
    barClass: "bg-chart-resolved",
  },
  {
    key: "handed_off",
    label: "dialihkan ke admin",
    column: "Dialihkan",
    barClass: "bg-chart-handed-off",
  },
  {
    key: "active",
    label: "masih berjalan",
    column: "Berjalan",
    barClass: "bg-chart-active",
  },
];
// Gridline steps to choose from; the chart keeps at most four steps above zero.
const NICE_STEPS = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000];
const MAX_STEPS = 4;
// With 30 days, only every fifth day (and today) gets a label, so the labels do not collide.
const LABEL_EVERY_LONG = 5;

const dayTotal = (day) => day.closed + day.handed_off + day.active;

// Picks the gridlines: the smallest nice step that fits the tallest bar in four steps.
// Quiet days still get a 0–4 axis, so one conversation is not drawn as a full-height bar.
const buildScale = (days) => {
  const tallest = Math.max(
    0,
    ...days.map((day) => Math.max(day.closed, day.handed_off, day.active)),
  );
  const step =
    NICE_STEPS.find((candidate) => candidate * MAX_STEPS >= tallest) ??
    NICE_STEPS.at(-1);
  const top = Math.max(MAX_STEPS, Math.ceil(tallest / step) * step);
  const ticks = [];
  for (let value = 0; value <= top; value += step) {
    ticks.push(value);
  }
  return { top, ticks };
};

const describeDay = (day) =>
  SERIES.map((series) => `${day[series.key]} ${series.label}`).join(", ");

function Legend() {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-secondary">
      {SERIES.map((series) => (
        <li key={series.key} className="flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className={`size-2.5 rounded-sm ${series.barClass}`}
          />
          {series.label.charAt(0).toUpperCase() + series.label.slice(1)}
        </li>
      ))}
    </ul>
  );
}

// Bars drawn with divs, no chart library (brief, celah 8). Each day is a button that picks the
// day for the detail box; its aria-label carries the numbers, the bars themselves are hidden.
function BarChart({ days, selectedDate, onSelect }) {
  const { top, ticks } = buildScale(days);
  const lastIndex = days.length - 1;
  const long = days.length > 7;
  const scrollRef = useRef(null);

  // On a phone, 30 days are wider than the screen and scroll sideways.
  // Start at the right end, so today is in view without scrolling.
  useEffect(() => {
    const scroller = scrollRef.current;
    scroller.scrollLeft = scroller.scrollWidth;
  }, [days.length]);
  const height = (value) => `${(value / top) * 100}%`;

  return (
    <div className="flex gap-2">
      <div
        aria-hidden="true"
        className="relative mt-6 h-48 w-6 shrink-0 text-right text-xs text-muted"
      >
        {ticks.map((tick) => (
          <span
            key={tick}
            className="absolute right-0 translate-y-1/2"
            style={{ bottom: height(tick) }}
          >
            {tick}
          </span>
        ))}
      </div>
      <div ref={scrollRef} className="min-w-0 grow overflow-x-auto">
        <div
          role="group"
          aria-label="Grafik percakapan per hari"
          className={`relative flex h-62 items-stretch ${long ? "min-w-135 sm:min-w-0" : ""}`}
        >
          {/* Gridlines, behind the columns. The picked column is tinted with a see-through navy, not a solid
              grey, so the lines stay visible through it. pt-6 on each column leaves room for the total. */}
          <div aria-hidden="true" className="absolute inset-x-0 top-6 h-48">
            {ticks.map((tick) => (
              <span
                key={tick}
                className="absolute inset-x-0 border-t border-divider"
                style={{ bottom: height(tick) }}
              />
            ))}
          </div>
          {days.map((day, index) => {
            const isToday = index === lastIndex;
            const isSelected = day.date === selectedDate;
            const tallest = Math.max(day.closed, day.handed_off, day.active);
            const showLabel =
              !long || isToday || (lastIndex - index) % LABEL_EVERY_LONG === 0;
            return (
              <button
                key={day.date}
                type="button"
                aria-pressed={isSelected}
                aria-label={`${isToday ? "Hari ini, " : ""}${formatDayName(day.date)}: ${describeDay(day)}`}
                onClick={() => onSelect(day.date)}
                className={`relative flex min-w-0 flex-1 flex-col rounded-lg pt-6 ${
                  isSelected ? "bg-navy/5" : ""
                }`}
              >
                <span
                  aria-hidden="true"
                  className="relative flex h-48 items-end justify-center gap-0.5 px-0.5"
                >
                  {/* 30 columns leave no room for a number on each; the detail box and the table have it */}
                  {!long && (
                    <span
                      className="absolute inset-x-0 text-center text-xs font-bold text-secondary"
                      style={{ bottom: `calc(${height(tallest)} + 0.25rem)` }}
                    >
                      {dayTotal(day)}
                    </span>
                  )}
                  {SERIES.map((series) => (
                    <span
                      key={series.key}
                      className={`w-full max-w-4 rounded-t-sm ${series.barClass}`}
                      style={{ height: height(day[series.key]) }}
                    />
                  ))}
                </span>
                <span
                  aria-hidden="true"
                  className={`relative z-10 mt-2 text-center text-xs whitespace-nowrap ${
                    isToday ? "font-bold text-heading" : "text-muted"
                  }`}
                >
                  {/* Phones: weekday only ("Kam", "Ini", as in ringkasan-hp.png), so 7 labels fit */}
                  {showLabel && (
                    <>
                      <span className="sm:hidden">
                        {isToday ? "Ini" : formatWeekday(day.date)}
                      </span>
                      <span className="hidden sm:inline">
                        {isToday ? "Hari ini" : formatDayLabel(day.date)}
                      </span>
                    </>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// Column widths of the table, phone first, then from 640 px. Each heading stays on one line,
// so "Selesai di bot" (the longest) gets the widest number column. Sums: 22+26+20+18+14 = 100,
// 30+21+18+18+13 = 100. Full class names here, so Tailwind finds them when it scans the file.
const TABLE_COLUMNS = {
  day: "w-[22%] sm:w-[30%]",
  closed: "w-[26%] sm:w-[21%]",
  handed_off: "w-[20%] sm:w-[18%]",
  active: "w-[18%] sm:w-[18%]",
  total: "w-[14%] sm:w-[13%]",
};

// Same numbers as the chart; the table is also the screen reader path (brief, celah 8).
// table-fixed with the widths above, so the columns line up and the table fits a 390 px screen
// without scrolling sideways (narrower phones, like 360 px, scroll it). Headings and numbers are centered in their column, so each number
// sits right under its heading. The colored square is the same color as that series in the chart.
function DayTable({ days }) {
  const lastIndex = days.length - 1;
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-80 table-fixed text-xs sm:text-sm">
        <colgroup>
          <col className={TABLE_COLUMNS.day} />
          {SERIES.map((series) => (
            <col key={series.key} className={TABLE_COLUMNS[series.key]} />
          ))}
          <col className={TABLE_COLUMNS.total} />
        </colgroup>
        <thead className="border-b border-line text-[11px] font-semibold whitespace-nowrap text-muted sm:text-xs">
          <tr>
            <th scope="col" className="py-2 pr-1 text-left">
              Hari
            </th>
            {SERIES.map((series) => (
              <th key={series.key} scope="col" className="px-0.5 py-2">
                <span className="flex items-center justify-center gap-1 sm:gap-1.5">
                  <span
                    aria-hidden="true"
                    className={`size-2 shrink-0 rounded-sm ${series.barClass}`}
                  />
                  {series.column}
                </span>
              </th>
            ))}
            <th scope="col" className="px-0.5 py-2 text-center text-heading">
              Total
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-divider-soft tabular-nums">
          {days.map((day, index) => {
            const isToday = index === lastIndex;
            return (
              <tr key={day.date} className={isToday ? "font-semibold" : ""}>
                <td className="py-2.5 pr-1 whitespace-nowrap">
                  {isToday ? "Hari ini" : formatShortDay(day.date)}
                </td>
                {SERIES.map((series) => (
                  <td key={series.key} className="px-0.5 py-2.5 text-center">
                    {day[series.key]}
                  </td>
                ))}
                <td className="px-0.5 py-2.5 text-center font-bold text-heading">
                  {dayTotal(day)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

// The box under the chart: the picked day, today by default (brief, celah 2).
// The day on the first line, the three numbers together on the line below it.
function DayDetail({ day, isToday }) {
  return (
    <div className="mt-4 flex flex-col gap-1.5 rounded-xl bg-field px-4 py-3 text-sm ring-1 ring-line ring-inset">
      <span className="font-semibold text-heading">
        {isToday && "Hari ini, "}
        {formatDayName(day.date)} · {dayTotal(day)} percakapan
      </span>
      <div className="flex flex-wrap gap-x-4 gap-y-1">
        {SERIES.map((series) => (
          <span key={series.key} className="flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className={`size-2.5 shrink-0 rounded-full ${series.barClass}`}
            />
            <span className="font-bold text-heading">{day[series.key]}</span>
            {series.label}
          </span>
        ))}
      </div>
    </div>
  );
}

function ChartBody({ days, view }) {
  // null = nothing picked yet, which means the last day (today)
  const [pickedDate, setPickedDate] = useState(null);
  const lastDay = days.at(-1);
  // After a period change the picked day may be outside the new window
  const selected = days.find((day) => day.date === pickedDate) ?? lastDay;

  if (view === "table") {
    return <DayTable days={days} />;
  }
  return (
    <>
      {/* The table has the colors in its headings, so the legend only comes with the chart */}
      <div className="mb-4">
        <Legend />
      </div>
      <BarChart
        days={days}
        selectedDate={selected.date}
        onSelect={setPickedDate}
      />
      <DayDetail day={selected} isToday={selected === lastDay} />
    </>
  );
}

const VIEWS = [
  { value: "chart", label: "Grafik" },
  { value: "table", label: "Tabel" },
];

function ViewSwitch({ value, onChange }) {
  return (
    <div
      role="group"
      aria-label="Tampilan"
      className="inline-flex gap-1 rounded-xl bg-track p-1 inset-shadow-track"
    >
      {VIEWS.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className={`min-h-8 rounded-lg px-3 text-sm font-semibold text-navy ${
            value === option.value ? "bg-white shadow-card" : ""
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

const subtitleFor = (data) => {
  if (!data) {
    return "Klik satu hari untuk rinciannya";
  }
  const total = data.days.reduce((sum, day) => sum + dayTotal(day), 0);
  // The totals above the bars are only drawn up to 7 days (see BarChart)
  const totals =
    data.days.length > 7 ? "" : " · angka di atas = total per hari";
  return `${total} percakapan${totals} · klik satu hari untuk rinciannya`;
};

// "Percakapan per hari", from GET /api/stats/daily: one row per WIB day, empty days as zeros.
function DailyChart({ section }) {
  const [view, setView] = useState("chart");
  return (
    <Card
      title="Percakapan per hari"
      subtitle={subtitleFor(section.data)}
      action={<ViewSwitch value={view} onChange={setView} />}
    >
      <SectionBody
        section={section}
        title="Grafik per hari"
        skeleton={<Skeleton className="h-62 w-full" />}
      >
        {(data) => <ChartBody days={data.days} view={view} />}
      </SectionBody>
    </Card>
  );
}

export default DailyChart;
