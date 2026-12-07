// Every time on the dashboard is shown in WIB, whatever time zone the admin's laptop uses,
// so the numbers match the WIB days the API counts by.
const TIME_ZONE = "Asia/Jakarta";
const MINUTE = 60 * 1000;

const clockFormat = new Intl.DateTimeFormat("id-ID", {
  timeZone: TIME_ZONE,
  hour: "2-digit",
  minute: "2-digit",
});
const dayClockFormat = new Intl.DateTimeFormat("id-ID", {
  timeZone: TIME_ZONE,
  weekday: "short",
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
});
const dayFormat = new Intl.DateTimeFormat("id-ID", {
  timeZone: TIME_ZONE,
  weekday: "long",
  day: "numeric",
  month: "short",
});
const shortDateFormat = new Intl.DateTimeFormat("id-ID", {
  timeZone: TIME_ZONE,
  day: "numeric",
  month: "short",
});
const longDateFormat = new Intl.DateTimeFormat("id-ID", {
  timeZone: TIME_ZONE,
  day: "numeric",
  month: "short",
  year: "numeric",
});
const shortDayFormat = new Intl.DateTimeFormat("id-ID", {
  timeZone: TIME_ZONE,
  weekday: "short",
  day: "numeric",
  month: "short",
});
const weekdayFormat = new Intl.DateTimeFormat("id-ID", {
  timeZone: TIME_ZONE,
  weekday: "short",
});

// en-CA writes dates as 2026-11-27, which compares as text: the WIB calendar day of a moment
const dayKeyFormat = new Intl.DateTimeFormat("en-CA", {
  timeZone: TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
const DAY = 24 * 60 * MINUTE;
const wibDayKey = (time) => dayKeyFormat.format(new Date(time));

// "20.04"
export const formatClock = (time) => clockFormat.format(new Date(time));

// "4 Nov"
export const formatShortDate = (time) => shortDateFormat.format(new Date(time));

// Live chat contact list: "10.32" today, "Kemarin", "Sab" within the week, else "4 Nov".
// now: when the list was loaded (see minutesBetween for why the clock is not read here).
export const formatChatListTime = (time, now) => {
  const key = wibDayKey(time);
  if (key === wibDayKey(now)) {
    return formatClock(time);
  }
  if (key === wibDayKey(new Date(now) - DAY)) {
    return "Kemarin";
  }
  if (new Date(now) - new Date(time) < 6 * DAY) {
    return weekdayFormat.format(new Date(time));
  }
  return formatShortDate(time);
};

// Day line inside a chat: "Senin, 2 Nov"
export const formatDayHeading = (time) => dayFormat.format(new Date(time));

// True when two moments fall on different WIB days (a new day line in the chat)
export const isOtherWibDay = (first, second) =>
  wibDayKey(first) !== wibDayKey(second);

// "Rab, 4 Nov, 09.30"
export const formatDayClock = (time) => dayClockFormat.format(new Date(time));

// "4 Nov 2026"
export const formatLongDate = (time) => longDateFormat.format(new Date(time));

// "27 Okt – 2 Nov 2026" for a period; one date when both ends fall on the same WIB day.
export const formatDateRange = (start, end) => {
  const last = formatLongDate(end);
  if (formatLongDate(start) === last) {
    return last;
  }
  return `${shortDateFormat.format(new Date(start))} – ${last}`;
};

// The API sends a WIB calendar day as "2026-11-27". Midnight WIB of that day is a safe instant to format.
const wibMidnight = (dateText) => new Date(`${dateText}T00:00:00+07:00`);

// "Sel", under a chart column on phones
export const formatWeekday = (dateText) =>
  weekdayFormat.format(wibMidnight(dateText));

// "Sel 27", under a chart column
export const formatDayLabel = (dateText) =>
  `${weekdayFormat.format(wibMidnight(dateText))} ${Number(dateText.slice(8, 10))}`;

// "Sel, 27 Nov", in the chart's table
export const formatShortDay = (dateText) =>
  shortDayFormat.format(wibMidnight(dateText));

// "Selasa, 27 Nov", in the chart's detail box
export const formatDayName = (dateText) =>
  dayFormat.format(wibMidnight(dateText));

// Whole minutes from one time to another. Callers pass "to" (the moment the data arrived),
// because reading the clock while rendering would give a different answer on every render.
export const minutesBetween = (from, to) =>
  Math.max(Math.floor((new Date(to) - new Date(from)) / MINUTE), 0);

// "58 menit", "2 jam 11 menit", "3 jam"
export const formatDuration = (minutes) => {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) {
    return `${rest} menit`;
  }
  if (rest === 0) {
    return `${hours} jam`;
  }
  return `${hours} jam ${rest} menit`;
};

// How long something has waited: "45 menit", "2 jam 20 menit", and whole days from 24 hours on
export const formatWaiting = (minutes) => {
  const days = Math.floor(minutes / (24 * 60));
  return days === 0 ? formatDuration(minutes) : `${days} hari`;
};
