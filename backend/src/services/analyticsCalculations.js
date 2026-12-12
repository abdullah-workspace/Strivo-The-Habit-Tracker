const { toDateKey } = require('../utils/calendarDate');
const { isScheduled } = require('./scheduleService');

function percentage(completed, scheduled) {
  return scheduled === 0 ? 0 : Math.round((completed / scheduled) * 1000) / 10;
}

function buildDailyProgress(habits, logs, dates) {
  const completedOccurrences = new Set(
    logs
      .filter((log) => log.completed)
      .map((log) => `${log.habitId.toString()}:${toDateKey(log.completionDate)}`)
  );

  return dates.map((date) => {
    let scheduledCount = 0;
    let completedCount = 0;
    for (const habit of habits) {
      if (!isScheduled(habit, date)) {
        continue;
      }
      scheduledCount += 1;
      if (completedOccurrences.has(`${habit._id.toString()}:${date}`)) {
        completedCount += 1;
      }
    }

    return {
      date,
      scheduledCount,
      completedCount,
      completionPercentage: percentage(completedCount, scheduledCount)
    };
  });
}

function buildCategoryProgress(habits, logs, dates, categories) {
  const dailyByCategory = new Map(
    categories.map((category) => [
      category,
      { category, habitCount: 0, scheduledCount: 0, completedCount: 0 }
    ])
  );
  const habitsByCategory = new Map(categories.map((category) => [category, new Set()]));
  const completedOccurrences = new Set(
    logs
      .filter((log) => log.completed)
      .map((log) => `${log.habitId.toString()}:${toDateKey(log.completionDate)}`)
  );

  for (const habit of habits) {
    habitsByCategory.get(habit.category)?.add(habit._id.toString());
  }

  for (let dateIndex = 0; dateIndex < dates.length; dateIndex += 1) {
    for (const habit of habits) {
      if (!dailyByCategory.has(habit.category) || !isScheduled(habit, dates[dateIndex])) {
        continue;
      }
      const progress = dailyByCategory.get(habit.category);
      progress.scheduledCount += 1;
      if (completedOccurrences.has(`${habit._id.toString()}:${dates[dateIndex]}`)) {
        progress.completedCount += 1;
      }
    }
  }

  return categories.map((category) => {
    const progress = dailyByCategory.get(category);
    return {
      ...progress,
      habitCount: habitsByCategory.get(category).size,
      completionPercentage: percentage(progress.completedCount, progress.scheduledCount)
    };
  });
}

function summarizeProgress(dailyProgress) {
  const scheduledCount = dailyProgress.reduce((sum, day) => sum + day.scheduledCount, 0);
  const completedCount = dailyProgress.reduce((sum, day) => sum + day.completedCount, 0);
  return {
    scheduledCount,
    completedCount,
    completionPercentage: percentage(completedCount, scheduledCount)
  };
}

module.exports = {
  buildCategoryProgress,
  buildDailyProgress,
  percentage,
  summarizeProgress
};
