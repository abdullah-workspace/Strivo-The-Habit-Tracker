const DATE_KEY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

function pad(value) {
  return String(value).padStart(2, '0');
}

function toDateKey(date) {
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}

function parseDateKey(dateKey) {
  const match = DATE_KEY_PATTERN.exec(dateKey);
  if (!match) {
    throw new RangeError('Date must use YYYY-MM-DD format.');
  }
  const [, year, month, day] = match;
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
  if (toDateKey(date) !== dateKey) {
    throw new RangeError('Date must be a valid calendar date.');
  }
  return date;
}

export function getLocalDateString(date = new Date()) {
  if (typeof date === 'string') {
    parseDateKey(date);
    return date;
  }
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    throw new TypeError('Expected a valid Date or YYYY-MM-DD string.');
  }
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function getDateInTimezone(timeZone, date = new Date()) {
  if (!timeZone) {
    return getLocalDateString(date);
  }
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    throw new TypeError('Expected a valid Date.');
  }
  const parts = new Intl.DateTimeFormat('en', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${values.year}-${values.month}-${values.day}`;
}

export function addCalendarDays(dateKey, amount) {
  if (!Number.isInteger(amount)) {
    throw new TypeError('Calendar day offset must be an integer.');
  }
  const date = parseDateKey(dateKey);
  date.setUTCDate(date.getUTCDate() + amount);
  return toDateKey(date);
}

export function getPreviousDate(dateKey) {
  return addCalendarDays(dateKey, -1);
}

export function getNextDate(dateKey) {
  return addCalendarDays(dateKey, 1);
}

export function getMonthRange(month = getLocalDateString().slice(0, 7)) {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
    throw new RangeError('Month must use YYYY-MM format.');
  }
  const start = parseDateKey(`${month}-01`);
  const end = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 0));
  return {
    month,
    startDate: toDateKey(start),
    endDate: toDateKey(end),
    dayCount: end.getUTCDate(),
    startWeekday: start.getUTCDay()
  };
}

export function getMonthLabel(month) {
  const { startDate } = getMonthRange(month);
  return new Intl.DateTimeFormat(undefined, {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC'
  }).format(new Date(`${startDate}T12:00:00Z`));
}

export const WEEKDAY_NAMES = Object.freeze([
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday'
]);

export const SHORT_WEEKDAY_NAMES = Object.freeze([
  'Sun',
  'Mon',
  'Tue',
  'Wed',
  'Thu',
  'Fri',
  'Sat'
]);

const WEEKDAY_DISPLAY_ORDER = [1, 2, 3, 4, 5, 6, 0];

export function getScheduleSummary(frequency, scheduledDays = []) {
  if (frequency === 'daily') {
    return 'Every day';
  }
  if (!Array.isArray(scheduledDays) || scheduledDays.length === 0) {
    return 'No days selected';
  }
  const days = new Set(scheduledDays);
  return WEEKDAY_DISPLAY_ORDER
    .filter((weekday) => days.has(weekday))
    .map((weekday) => SHORT_WEEKDAY_NAMES[weekday])
    .join(', ');
}

export const HABIT_CATEGORIES = Object.freeze([
  'Health',
  'Fitness',
  'Learning',
  'Productivity',
  'Personal Development',
  'Mindfulness',
  'Lifestyle',
  'Other'
]);
