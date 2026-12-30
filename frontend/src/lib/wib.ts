/** WIB (Asia/Jakarta, UTC+7) week and date helpers for Bahasa Indonesia UI. */

const MONTHS_SHORT_ID = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

const MONTHS_LONG_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const DAYS_SHORT_ID = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
const DAYS_LONG_ID = [
  "Minggu",
  "Senin",
  "Selasa",
  "Rabu",
  "Kamis",
  "Jumat",
  "Sabtu",
];

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function parseIsoDate(isoDate: string): { year: number; month: number; day: number } {
  const [y, m, d] = isoDate.split("-").map(Number);
  return { year: y, month: m, day: d };
}

function dateToIsoUTC(dt: Date): string {
  return `${dt.getUTCFullYear()}-${pad2(dt.getUTCMonth() + 1)}-${pad2(dt.getUTCDate())}`;
}

/** Return today's YYYY-MM-DD calendar date in Asia/Jakarta (WIB). */
export function getTodayWibISO(): string {
  const fmt = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  return fmt.format(new Date());
}

/** Return the Monday YYYY-MM-DD of the current week in WIB. */
export function getCurrentWibMondayISO(): string {
  const todayIso = getTodayWibISO();
  const { year, month, day } = parseIsoDate(todayIso);
  const dt = new Date(Date.UTC(year, month - 1, day));
  const jsDay = dt.getUTCDay(); // 0=Sun, 1=Mon, ...
  const diffToMonday = jsDay === 0 ? -6 : 1 - jsDay;
  dt.setUTCDate(dt.getUTCDate() + diffToMonday);
  return dateToIsoUTC(dt);
}

/** Shift a YYYY-MM-DD Monday date by deltaWeeks. */
export function shiftWeekISO(weekStart: string, deltaWeeks: number): string {
  const { year, month, day } = parseIsoDate(weekStart);
  const dt = new Date(Date.UTC(year, month - 1, day));
  dt.setUTCDate(dt.getUTCDate() + deltaWeeks * 7);
  return dateToIsoUTC(dt);
}

export interface WeekDayInfo {
  isoDate: string;
  dayShort: string;
  dayFull: string;
  dayNumber: number;
  fullLabel: string;
}

/** Return the 7 Mon–Sun days starting from `weekStart` (YYYY-MM-DD). */
export function getWeekDays(weekStart: string): WeekDayInfo[] {
  const { year, month, day } = parseIsoDate(weekStart);
  const start = new Date(Date.UTC(year, month - 1, day));
  return Array.from({ length: 7 }, (_, i) => {
    const dt = new Date(start.getTime());
    dt.setUTCDate(start.getUTCDate() + i);
    const dow = dt.getUTCDay();
    const dNum = dt.getUTCDate();
    const mIdx = dt.getUTCMonth();
    return {
      isoDate: dateToIsoUTC(dt),
      dayShort: DAYS_SHORT_ID[dow],
      dayFull: DAYS_LONG_ID[dow],
      dayNumber: dNum,
      fullLabel: `${DAYS_LONG_ID[dow]}, ${dNum} ${MONTHS_LONG_ID[mIdx]}`,
    };
  });
}

/** Format a Monday–Sunday week range e.g. "28 Des – 3 Jan". */
export function formatWeekRangeId(weekStart: string): string {
  const days = getWeekDays(weekStart);
  const first = parseIsoDate(days[0].isoDate);
  const last = parseIsoDate(days[6].isoDate);
  if (first.month === last.month) {
    return `${first.day} – ${last.day} ${MONTHS_SHORT_ID[last.month - 1]}`;
  }
  return `${first.day} ${MONTHS_SHORT_ID[first.month - 1]} – ${last.day} ${MONTHS_SHORT_ID[last.month - 1]}`;
}

/** Format an ISO datetime string (e.g. from backend due_date_wib) into WIB text. */
export function formatDueTimeWib(isoDatetime: string, includeDay = false): string {
  const dt = new Date(isoDatetime);
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    weekday: "short",
  }).formatToParts(dt);

  const map: Record<string, string> = {};
  for (const p of parts) map[p.type] = p.value;
  const timeText = `${map.hour}.${map.minute} WIB`;
  if (!includeDay) return timeText;

  const iso = `${map.year}-${map.month}-${map.day}`;
  const { year, month, day } = parseIsoDate(iso);
  const dow = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  return `${DAYS_SHORT_ID[dow]}, ${day} ${MONTHS_SHORT_ID[month - 1]} · ${timeText}`;
}

/** Convert an ISO datetime to local WIB { date: "YYYY-MM-DD", time: "HH:MM" } for inputs. */
export function toWibDateTimeInputs(isoDatetime: string): {
  date: string;
  time: string;
} {
  const dt = new Date(isoDatetime);
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(dt);
  const map: Record<string, string> = {};
  for (const p of parts) map[p.type] = p.value;
  return {
    date: `${map.year}-${map.month}-${map.day}`,
    time: `${map.hour}:${map.minute}`,
  };
}

/** Build an ISO-8601 datetime string pinned to +07:00 (WIB). */
export function buildWibIsoDateTime(dateStr: string, timeStr: string): string {
  const safeTime = timeStr && /^\d{2}:\d{2}$/.test(timeStr) ? timeStr : "21:00";
  return `${dateStr}T${safeTime}:00+07:00`;
}
