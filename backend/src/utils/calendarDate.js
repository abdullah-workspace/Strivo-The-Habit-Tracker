function isValidDateKey(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function toDateKey(value) {
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) {
      throw new TypeError('Date must be valid.');
    }
    return value.toISOString().slice(0, 10);
  }

  if (typeof value === 'string') {
    if (isValidDateKey(value)) {
      return value;
    }

    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toISOString().slice(0, 10);
    }
  }

  throw new TypeError('Date must be a valid calendar date or timestamp.');
}

function toUtcDate(value) {
  const dateKey = toDateKey(value);
  return new Date(`${dateKey}T00:00:00.000Z`);
}

function addDays(value, amount) {
  if (!Number.isInteger(amount)) {
    throw new TypeError('Day offset must be an integer.');
  }

  const date = toUtcDate(value);
  date.setUTCDate(date.getUTCDate() + amount);
  return date.toISOString().slice(0, 10);
}

function weekday(value) {
  return toUtcDate(value).getUTCDay();
}

function localDateKey(instant, timeZone) {
  const date = instant instanceof Date ? instant : new Date(instant);
  if (Number.isNaN(date.getTime())) {
    throw new TypeError('Instant must be a valid date.');
  }

  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${values.year.padStart(4, '0')}-${values.month}-${values.day}`;
}

module.exports = {
  addDays,
  isValidDateKey,
  localDateKey,
  toDateKey,
  toUtcDate,
  weekday
};
