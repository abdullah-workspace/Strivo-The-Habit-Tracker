const { addDays, toDateKey, toUtcDate, weekday } = require('../utils/calendarDate');

function getWeekRange(anchorDate) {
  const anchor = toDateKey(anchorDate);
  const daysSinceMonday = (weekday(anchor) + 6) % 7;
  const startDate = addDays(anchor, -daysSinceMonday);
  const dates = Array.from({ length: 7 }, (_value, index) => addDays(startDate, index));
  return {
    startDate,
    endDate: dates[dates.length - 1],
    dates
  };
}

function getMonthRange(month) {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
    throw new TypeError('Month must use YYYY-MM format.');
  }

  const startDate = `${month}-01`;
  const firstOfNextMonth = toUtcDate(startDate);
  firstOfNextMonth.setUTCMonth(firstOfNextMonth.getUTCMonth() + 1);
  const endDateExclusive = firstOfNextMonth.toISOString().slice(0, 10);
  const dates = [];
  for (let date = startDate; date < endDateExclusive; date = addDays(date, 1)) {
    dates.push(date);
  }
  return {
    month,
    startDate,
    endDate: dates[dates.length - 1],
    endDateExclusive,
    dates
  };
}

function getDefaultRange(endDate, days = 30) {
  if (!Number.isInteger(days) || days < 1) {
    throw new TypeError('Range length must be a positive integer.');
  }
  const end = toDateKey(endDate);
  return {
    startDate: addDays(end, 1 - days),
    endDate: end
  };
}

function toDateQueryRange(startDate, endDate) {
  return {
    $gte: toUtcDate(startDate),
    $lt: toUtcDate(addDays(endDate, 1))
  };
}

module.exports = {
  getDefaultRange,
  getMonthRange,
  getWeekRange,
  toDateQueryRange
};
