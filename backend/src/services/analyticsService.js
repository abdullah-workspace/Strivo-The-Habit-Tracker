const ApiError = require('../middleware/ApiError');
const Habit = require('../models/Habit');
const HabitLog = require('../models/HabitLog');
const User = require('../models/User');
const { categories } = require('../validators/habitValidators');
const {
  addDays,
  localDateKey,
  toDateKey,
  toUtcDate
} = require('../utils/calendarDate');
const { calculateStreaks } = require('./streakService');
const { isScheduled, listScheduledDates } = require('./scheduleService');
const {
  buildCategoryProgress,
  buildDailyProgress,
  summarizeProgress
} = require('./analyticsCalculations');
const {
  getDefaultRange,
  getMonthRange,
  getWeekRange,
  toDateQueryRange
} = require('./analyticsDateService');

async function getCurrentUser(userId) {
  const user = await User.findById(userId).select('timezone').lean();
  if (!user) {
    throw new ApiError(401, 'AUTH_USER_NOT_FOUND', 'The authenticated user no longer exists.');
  }
  return user;
}

async function getActiveHabits(userId) {
  return Habit.find({ userId, status: 'active' })
    .select('name category frequency scheduledDays startDate status')
    .sort({ createdAt: 1, _id: 1 })
    .lean();
}

async function getCompletedLogs(userId, habits, startDate, endDate) {
  if (habits.length === 0) {
    return [];
  }
  return HabitLog.find({
    userId,
    habitId: { $in: habits.map((habit) => habit._id) },
    completed: true,
    completionDate: toDateQueryRange(startDate, endDate)
  })
    .select('habitId completionDate completed')
    .lean();
}

async function getStreakSummaries(userId, habits, asOfDate) {
  if (habits.length === 0) {
    return [];
  }

  const eligibleHabits = habits.filter((habit) => toDateKey(habit.startDate) <= asOfDate);
  if (eligibleHabits.length === 0) {
    return habits.map((habit) => ({
      habitId: habit._id,
      name: habit.name,
      currentStreak: 0,
      longestStreak: 0
    }));
  }

  const earliestStartDate = eligibleHabits
    .map((habit) => toDateKey(habit.startDate))
    .sort()[0];
  const logs = await getCompletedLogs(
    userId,
    eligibleHabits,
    earliestStartDate,
    asOfDate
  );
  const completedByHabit = new Map();
  for (const log of logs) {
    const habitId = log.habitId.toString();
    if (!completedByHabit.has(habitId)) {
      completedByHabit.set(habitId, []);
    }
    completedByHabit.get(habitId).push(log.completionDate);
  }

  return habits.map((habit) => {
    const startDate = toDateKey(habit.startDate);
    if (startDate > asOfDate) {
      return {
        habitId: habit._id,
        name: habit.name,
        currentStreak: 0,
        longestStreak: 0
      };
    }
    const scheduledDates = listScheduledDates(habit, startDate, asOfDate);
    const stats = calculateStreaks(
      scheduledDates,
      completedByHabit.get(habit._id.toString()) || [],
      asOfDate
    );
    return {
      habitId: habit._id,
      name: habit.name,
      currentStreak: stats.currentStreak,
      longestStreak: stats.longestStreak
    };
  });
}

async function getRecentActivity(userId, asOfDate) {
  const logs = await HabitLog.find({
    userId,
    completed: true,
    completionDate: { $lt: toUtcDate(addDays(asOfDate, 1)) }
  })
    .sort({ completionDate: -1, createdAt: -1 })
    .limit(10)
    .select('habitId completionDate actualValue notes')
    .lean();
  if (logs.length === 0) {
    return [];
  }

  const habits = await Habit.find({
    userId,
    _id: { $in: logs.map((log) => log.habitId) }
  }).select('name category').lean();
  const habitsById = new Map(habits.map((habit) => [habit._id.toString(), habit]));
  return logs.map((log) => {
    const habit = habitsById.get(log.habitId.toString());
    return {
      date: toDateKey(log.completionDate),
      habitId: log.habitId,
      habitName: habit ? habit.name : null,
      category: habit ? habit.category : null,
      actualValue: log.actualValue,
      notes: log.notes
    };
  });
}

function getUpcomingHabits(habits, today) {
  const startDate = addDays(today, 1);
  const endDate = addDays(today, 7);
  const upcoming = [];
  for (const habit of habits) {
    for (const date of listScheduledDates(habit, startDate, endDate)) {
      upcoming.push({
        date,
        habitId: habit._id,
        name: habit.name,
        category: habit.category
      });
    }
  }
  return upcoming
    .sort((left, right) => left.date.localeCompare(right.date) || left.name.localeCompare(right.name))
    .slice(0, 20);
}

function getStreakHighlights(summaries) {
  const current = [...summaries].sort(
    (left, right) => right.currentStreak - left.currentStreak || left.name.localeCompare(right.name)
  );
  const longest = [...summaries].sort(
    (left, right) => right.longestStreak - left.longestStreak || left.name.localeCompare(right.name)
  );
  return {
    currentStreak: current.length > 0 ? current[0].currentStreak : 0,
    longestStreak: longest.length > 0 ? longest[0].longestStreak : 0,
    current: current.filter((habit) => habit.currentStreak > 0).slice(0, 5),
    longest: longest.filter((habit) => habit.longestStreak > 0).slice(0, 5)
  };
}

async function getDashboard(userId) {
  const [user, habits] = await Promise.all([
    getCurrentUser(userId),
    getActiveHabits(userId)
  ]);
  const today = localDateKey(new Date(), user.timezone);
  const week = getWeekRange(today);
  const month = getMonthRange(today.slice(0, 7));
  const rangeStart = week.startDate < month.startDate ? week.startDate : month.startDate;
  const rangeEnd = week.endDate > month.endDate ? week.endDate : month.endDate;
  const [logs, streakSummaries, recentActivity] = await Promise.all([
    getCompletedLogs(userId, habits, rangeStart, rangeEnd),
    getStreakSummaries(userId, habits, today),
    getRecentActivity(userId, today)
  ]);

  const weeklyDays = buildDailyProgress(habits, logs, week.dates);
  const monthlyDays = buildDailyProgress(habits, logs, month.dates);
  const todayProgress = weeklyDays.find((day) => day.date === today) || {
    date: today,
    scheduledCount: 0,
    completedCount: 0,
    completionPercentage: 0
  };

  return {
    date: today,
    activeHabitCount: habits.length,
    completedToday: todayProgress.completedCount,
    todayCompletionPercentage: todayProgress.completionPercentage,
    streakHighlights: getStreakHighlights(streakSummaries),
    weeklyProgress: {
      startDate: week.startDate,
      endDate: week.endDate,
      ...summarizeProgress(weeklyDays),
      days: weeklyDays
    },
    monthlyProgress: {
      month: month.month,
      ...summarizeProgress(monthlyDays),
      days: monthlyDays
    },
    recentActivity,
    upcomingScheduledHabits: getUpcomingHabits(habits, today)
  };
}

async function getWeeklyAnalytics(userId, anchorDate) {
  const [user, habits] = await Promise.all([
    getCurrentUser(userId),
    getActiveHabits(userId)
  ]);
  const week = getWeekRange(anchorDate || localDateKey(new Date(), user.timezone));
  const logs = await getCompletedLogs(userId, habits, week.startDate, week.endDate);
  const days = buildDailyProgress(habits, logs, week.dates);
  return {
    week: { startDate: week.startDate, endDate: week.endDate },
    ...summarizeProgress(days),
    days
  };
}

async function getMonthlyAnalytics(userId, monthValue) {
  const [user, habits] = await Promise.all([
    getCurrentUser(userId),
    getActiveHabits(userId)
  ]);
  const month = getMonthRange(monthValue || localDateKey(new Date(), user.timezone).slice(0, 7));
  const logs = await getCompletedLogs(userId, habits, month.startDate, month.endDate);
  const days = buildDailyProgress(habits, logs, month.dates);
  return {
    month: month.month,
    ...summarizeProgress(days),
    days
  };
}

function resolveRange(range, today) {
  return range.from && range.to
    ? { startDate: range.from, endDate: range.to }
    : getDefaultRange(today);
}

async function getCategoryAnalytics(userId, range) {
  const [user, habits] = await Promise.all([
    getCurrentUser(userId),
    getActiveHabits(userId)
  ]);
  const dates = resolveRange(range, localDateKey(new Date(), user.timezone));
  const logs = await getCompletedLogs(userId, habits, dates.startDate, dates.endDate);
  return {
    range: { from: dates.startDate, to: dates.endDate },
    categories: buildCategoryProgress(habits, logs, buildDateKeys(dates.startDate, dates.endDate), categories)
  };
}

function buildDateKeys(startDate, endDate) {
  const dates = [];
  for (let date = startDate; date <= endDate; date = addDays(date, 1)) {
    dates.push(date);
  }
  return dates;
}

async function getHabitAnalytics(userId, habitId, range) {
  const [user, habit] = await Promise.all([
    getCurrentUser(userId),
    Habit.findOne({ _id: habitId, userId }).lean()
  ]);
  if (!habit) {
    throw new ApiError(404, 'HABIT_NOT_FOUND', 'Habit not found.');
  }

  const today = localDateKey(new Date(), user.timezone);
  const dates = resolveRange(range, today);
  const dateKeys = buildDateKeys(dates.startDate, dates.endDate);
  const [rangeLogs, historyLogs] = await Promise.all([
    HabitLog.find({
      userId,
      habitId: habit._id,
      completed: true,
      completionDate: toDateQueryRange(dates.startDate, dates.endDate)
    })
      .sort({ completionDate: -1 })
      .limit(366)
    .select('habitId completionDate completed actualValue notes')
      .lean(),
    toDateKey(habit.startDate) > today
      ? Promise.resolve([])
      : HabitLog.find({
        userId,
        habitId: habit._id,
        completed: true,
        completionDate: toDateQueryRange(toDateKey(habit.startDate), today)
      })
        .select('completionDate')
        .lean()
  ]);

  const days = buildDailyProgress([habit], rangeLogs, dateKeys);
  const startDate = toDateKey(habit.startDate);
  const streakDates = startDate > today ? [] : listScheduledDates(habit, startDate, today);
  const streak = calculateStreaks(
    streakDates,
    historyLogs.map((log) => log.completionDate),
    today
  );

  return {
    habit,
    range: { from: dates.startDate, to: dates.endDate },
    ...summarizeProgress(days),
    streak,
    days,
    history: rangeLogs
  };
}

module.exports = {
  getCategoryAnalytics,
  getDashboard,
  getHabitAnalytics,
  getMonthlyAnalytics,
  getWeeklyAnalytics
};
