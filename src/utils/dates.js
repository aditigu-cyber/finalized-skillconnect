// Calendar dates as 'YYYY-MM-DD' strings. Pure helpers: no React, Firebase or import.meta.env,
// so Node tests can import this file directly.

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

// Today in the browser's (or Node's) local time zone, as 'YYYY-MM-DD'.
export function localToday(now = new Date()) {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// 'YYYY-MM-DD' → 'Sun, 20 Dec'; anything unparseable comes back as it was.
export function formatDisplayDate(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}

// 'YYYY-MM-DD' → milliseconds at UTC midnight, or NaN. Working in UTC means no time zone or
// daylight-saving change can move a date by a day.
function utcMs(dateStr) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(typeof dateStr === 'string' ? dateStr : '');
  return m ? Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : NaN;
}

function utcDateString(ms) {
  return new Date(ms).toISOString().slice(0, 10);
}

// Moves a workshop's date and registration deadline forward together by the smallest whole
// number of weeks that puts the deadline on or after `today` (the deadline day itself is still
// open), so a demo workshop keeps its weekday. Returns null when no shift is needed, or when a
// date is missing or not 'YYYY-MM-DD'.
export function rollForwardDates({ date, registrationDeadline }, today) {
  const start = utcMs(date);
  const deadline = utcMs(registrationDeadline);
  const now = utcMs(today);
  if (Number.isNaN(start) || Number.isNaN(deadline) || Number.isNaN(now)) return null;
  if (deadline >= now) return null;

  const shift = Math.ceil((now - deadline) / WEEK_MS) * WEEK_MS;
  const newDate = utcDateString(start + shift);
  return {
    date: newDate,
    registrationDeadline: utcDateString(deadline + shift),
    displayDate: formatDisplayDate(newDate),
  };
}
