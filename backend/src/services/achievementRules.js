const { addDays, toDateKey } = require('../utils/calendarDate');
const { getWeekRange } = require('./analyticsDateService');
const { listScheduledDates } = require('./scheduleService');

function evaluateAchievement(achievement, metrics) {
  const rule = achievement.criteria;
  if (!rule || !Number.isFinite(rule.threshold) || rule.threshold <= 0) {
    throw new TypeError(`Achievement ${achievement.code} has an invalid threshold.`);
  }

  let value;
  if (rule.type === 'completions') {
    value = metrics.totalCompletions;
  } else if (rule.type === 'streak') {
    value = metrics.bestStreak;
  } else if (rule.type === 'perfectWeek') {
    value = metrics.perfectWeeks;
  } else {
    throw new TypeError(`Achievement ${achievement.code} has an unsupported rule type.`);
  }

  if (!Number.isFinite(value) || value < 0) {
    throw new TypeError(`Achievement metrics for ${achievement.code} are invalid.`);
  }

  return {
    eligible: value >= rule.threshold,
    progress: Math.min(100, Math.round((value / rule.threshold) * 1000) / 10)
  };
}

function countPerfectWeeks(habits, completedDatesByHabit, asOfDate) {
  const asOfKey = toDateKey(asOfDate);
  if (habits.length === 0) {
    return 0;
  }

  const firstCurrentWeek = getWeekRange(asOfKey).startDate;
  const lastCompleteWeekEnd = addDays(firstCurrentWeek, -1);
  const earliestStartDate = habits
    .map((habit) => toDateKey(habit.startDate))
    .sort()[0];
  if (earliestStartDate > lastCompleteWeekEnd) {
    return 0;
  }

  let weekStart = getWeekRange(earliestStartDate).startDate;
  let perfectWeeks = 0;
  while (weekStart < firstCurrentWeek) {
    const weekEnd = addDays(weekStart, 6);
    let scheduledOccurrences = 0;
    let completedOccurrences = 0;

    for (const habit of habits) {
      const startDate = toDateKey(habit.startDate);
      const from = startDate > weekStart ? startDate : weekStart;
      if (from > weekEnd) {
        continue;
      }

      const scheduledDates = listScheduledDates(habit, from, weekEnd);
      const completedDates = completedDatesByHabit.get(habit._id.toString()) || new Set();
      scheduledOccurrences += scheduledDates.length;
      completedOccurrences += scheduledDates.filter((date) => completedDates.has(date)).length;
    }

    if (scheduledOccurrences > 0 && completedOccurrences === scheduledOccurrences) {
      perfectWeeks += 1;
    }
    weekStart = addDays(weekStart, 7);
  }

  return perfectWeeks;
}

module.exports = {
  countPerfectWeeks,
  evaluateAchievement
};
