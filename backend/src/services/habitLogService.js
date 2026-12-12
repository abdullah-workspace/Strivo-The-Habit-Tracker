const ApiError = require('../middleware/ApiError');
const Habit = require('../models/Habit');
const HabitLog = require('../models/HabitLog');
const User = require('../models/User');
const { calculateStreaks } = require('./streakService');
const { evaluateUserAchievements } = require('./achievementService');
const { isScheduled, listScheduledDates } = require('./scheduleService');
const {
  addDays,
  localDateKey,
  toDateKey,
  toUtcDate
} = require('../utils/calendarDate');
const { findOwnedHabit } = require('./habitService');

async function findCurrentUser(userId) {
  const user = await User.findById(userId).select('timezone');
  if (!user) {
    throw new ApiError(401, 'AUTH_USER_NOT_FOUND', 'The authenticated user no longer exists.');
  }
  return user;
}

function dateRangeQuery(from, to) {
  const completionDate = {};
  if (from) {
    completionDate.$gte = toUtcDate(from);
  }
  if (to) {
    completionDate.$lt = toUtcDate(addDays(to, 1));
  }
  return Object.keys(completionDate).length > 0 ? { completionDate } : {};
}

async function listHabitLogs(userId, { from, to, page, limit }) {
  const query = { userId, ...dateRangeQuery(from, to) };
  const skip = (page - 1) * limit;
  const [logs, total] = await Promise.all([
    HabitLog.find(query).sort({ completionDate: -1, _id: -1 }).skip(skip).limit(limit),
    HabitLog.countDocuments(query)
  ]);
  return {
    logs,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit)
    }
  };
}

async function getScheduledHabitsForDate(userId, date) {
  const dateKey = toDateKey(date);
  const dateStart = toUtcDate(dateKey);
  const dateEnd = toUtcDate(addDays(dateKey, 1));
  const habits = await Habit.find({
    userId,
    status: 'active',
    startDate: { $lt: dateEnd }
  }).sort({ createdAt: 1, _id: 1 });
  const scheduledHabits = habits.filter((habit) => isScheduled(habit, dateKey));
  if (scheduledHabits.length === 0) {
    return { date: dateKey, habits: [] };
  }

  const logs = await HabitLog.find({
    userId,
    habitId: { $in: scheduledHabits.map((habit) => habit._id) },
    completionDate: { $gte: dateStart, $lt: dateEnd }
  });
  const logsByHabitId = new Map(logs.map((log) => [log.habitId.toString(), log]));

  return {
    date: dateKey,
    habits: scheduledHabits.map((habit) => {
      const log = logsByHabitId.get(habit._id.toString()) || null;
      return {
        habit,
        completed: Boolean(log && log.completed),
        log
      };
    })
  };
}

async function getMonthlyCalendar(userId, month) {
  const firstDate = toUtcDate(`${month}-01`);
  const nextMonth = new Date(firstDate);
  nextMonth.setUTCMonth(nextMonth.getUTCMonth() + 1);
  const endDateKey = nextMonth.toISOString().slice(0, 10);
  const endDate = toUtcDate(endDateKey);
  const logs = await HabitLog.find({
    userId,
    completed: true,
    completionDate: { $gte: firstDate, $lt: endDate }
  }).select('completionDate');

  const activityByDate = new Map();
  for (const log of logs) {
    const dateKey = toDateKey(log.completionDate);
    activityByDate.set(dateKey, (activityByDate.get(dateKey) || 0) + 1);
  }

  const days = [];
  for (let dateKey = toDateKey(firstDate); dateKey < endDateKey; dateKey = addDays(dateKey, 1)) {
    days.push({
      date: dateKey,
      completedCount: activityByDate.get(dateKey) || 0
    });
  }
  return { month, days };
}

async function getHabitStreak(userId, habit, timeZone, asOfDate = localDateKey(new Date(), timeZone)) {
  const startDate = toDateKey(habit.startDate);
  const scheduledDates = startDate > asOfDate
    ? []
    : listScheduledDates(habit, startDate, asOfDate);
  const completedDates = scheduledDates.length === 0
    ? []
    : await HabitLog.distinct('completionDate', {
      userId,
      habitId: habit._id,
      completed: true,
      completionDate: {
        $gte: toUtcDate(startDate),
        $lt: toUtcDate(addDays(asOfDate, 1))
      }
    });

  return calculateStreaks(scheduledDates, completedDates, asOfDate);
}

async function completeHabit(userId, habitId, date, details) {
  const [user, habit] = await Promise.all([
    findCurrentUser(userId),
    findOwnedHabit(userId, habitId)
  ]);
  if (habit.status !== 'active') {
    throw new ApiError(400, 'HABIT_NOT_ACTIVE', 'Only active habits can be completed.');
  }
  if (!isScheduled(habit, date)) {
    throw new ApiError(400, 'HABIT_NOT_SCHEDULED', 'This habit is not scheduled for that date.');
  }

  const completionDate = toUtcDate(date);
  const filter = { userId, habitId: habit._id, completionDate };
  const setFields = { completed: true };
  if (details.actualValue !== undefined) {
    setFields.actualValue = details.actualValue;
  }
  if (details.notes !== undefined) {
    setFields.notes = details.notes;
  }

  let log;
  try {
    log = await HabitLog.findOneAndUpdate(
      filter,
      {
        $set: setFields,
        $setOnInsert: { userId, habitId: habit._id, completionDate }
      },
      {
        returnDocument: 'after',
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true
      }
    );
  } catch (error) {
    if (error.code !== 11000) {
      throw error;
    }
    log = await HabitLog.findOneAndUpdate(filter, { $set: setFields }, {
      returnDocument: 'after',
      runValidators: true
    });
    if (!log) {
      throw error;
    }
  }

  const habitStillExists = await Habit.exists({ _id: habit._id, userId });
  if (!habitStillExists) {
    await HabitLog.deleteOne(filter);
    throw new ApiError(404, 'HABIT_NOT_FOUND', 'Habit not found.');
  }

  const streak = await getHabitStreak(userId, habit, user.timezone);
  const newlyUnlockedAchievements = await evaluateUserAchievements(userId, user.timezone);
  return { log, streak, newlyUnlockedAchievements };
}

async function undoHabitCompletion(userId, habitId, date) {
  const [user, habit] = await Promise.all([
    findCurrentUser(userId),
    findOwnedHabit(userId, habitId)
  ]);
  const log = await HabitLog.findOneAndDelete({
    userId,
    habitId: habit._id,
    completionDate: toUtcDate(date)
  });
  if (!log) {
    throw new ApiError(404, 'HABIT_LOG_NOT_FOUND', 'Habit completion not found.');
  }

  const streak = await getHabitStreak(userId, habit, user.timezone);
  const newlyUnlockedAchievements = await evaluateUserAchievements(userId, user.timezone);
  return { log, streak, newlyUnlockedAchievements };
}

module.exports = {
  completeHabit,
  getHabitStreak,
  getMonthlyCalendar,
  getScheduledHabitsForDate,
  listHabitLogs,
  undoHabitCompletion
};
