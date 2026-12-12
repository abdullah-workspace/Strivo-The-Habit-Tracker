const { addDays, toDateKey, weekday } = require('../utils/calendarDate');

function isScheduled(habit, date) {
  if (!habit || typeof habit !== 'object') {
    throw new TypeError('Habit must be an object.');
  }

  const dateKey = toDateKey(date);
  const startDateKey = toDateKey(habit.startDate);
  if (dateKey < startDateKey) {
    return false;
  }

  if (habit.frequency === 'daily') {
    return true;
  }

  if (habit.frequency === 'weekly' || habit.frequency === 'selectedDays') {
    return Array.isArray(habit.scheduledDays) && habit.scheduledDays.includes(weekday(dateKey));
  }

  throw new TypeError('Habit frequency must be daily, weekly, or selectedDays.');
}

function listScheduledDates(habit, from, to) {
  const fromKey = toDateKey(from);
  const toKey = toDateKey(to);
  if (fromKey > toKey) {
    throw new RangeError('Start of date range must not be after its end.');
  }

  const dates = [];
  for (let date = fromKey; date <= toKey; date = addDays(date, 1)) {
    if (isScheduled(habit, date)) {
      dates.push(date);
    }
  }
  return dates;
}

module.exports = {
  isScheduled,
  listScheduledDates
};
