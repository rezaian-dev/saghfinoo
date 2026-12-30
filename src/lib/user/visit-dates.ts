// Visit days are calendar days in Tehran, from tomorrow for the next 7 days.
// Iran has no DST since 2022, so adding whole 24-hour steps stays on the same local calendar.
const TEHRAN = "Asia/Tehran";
const DAY_MS = 24 * 60 * 60 * 1000;

const dayKey = (date: Date) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: TEHRAN, year: "numeric", month: "2-digit", day: "2-digit" }).format(date);

export function visitDayWindow(now: Date = new Date()): string[] {
  return Array.from({ length: 7 }, (_, i) => dayKey(new Date(now.getTime() + (i + 1) * DAY_MS)));
}

export function isVisitDayAllowed(day: string, now: Date = new Date()): boolean {
  return visitDayWindow(now).includes(day);
}
