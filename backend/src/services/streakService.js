const { toDateKey } = require('../utils/calendarDate');

function calculateStreaks(scheduledDates, completedDates, asOfDate) {
  if (!Array.isArray(scheduledDates) || !Array.isArray(completedDates)) {
    throw new TypeError('Scheduled and completed dates must be arrays.');
  }

  const asOfKey = toDateKey(asOfDate);
  const scheduled = [...new Set(scheduledDates.map(toDateKey))]
    .filter((date) => date <= asOfKey)
    .sort();
  const scheduledSet = new Set(scheduled);
  const completed = new Set(
    completedDates
      .map(toDateKey)
      .filter((date) => date <= asOfKey && scheduledSet.has(date))
  );

  let longestStreak = 0;
  let runLength = 0;
  for (const date of scheduled) {
    if (completed.has(date)) {
      runLength += 1;
      longestStreak = Math.max(longestStreak, runLength);
    } else {
      runLength = 0;
    }
  }

  let currentStreak = 0;
  for (let index = scheduled.length - 1; index >= 0; index -= 1) {
    const date = scheduled[index];
    if (date === asOfKey && !completed.has(date)) {
      continue;
    }
    if (!completed.has(date)) {
      break;
    }
    currentStreak += 1;
  }

  const completedOccurrences = completed.size;
  const completionPercentage = scheduled.length === 0
    ? 0
    : Math.round((completedOccurrences / scheduled.length) * 1000) / 10;

  return {
    currentStreak,
    longestStreak,
    completionPercentage,
    completedOccurrences,
    scheduledOccurrences: scheduled.length
  };
}

module.exports = {
  calculateStreaks
};
