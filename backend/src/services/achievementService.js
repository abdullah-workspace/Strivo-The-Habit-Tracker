const ApiError = require('../middleware/ApiError');
const Achievement = require('../models/Achievement');
const Habit = require('../models/Habit');
const HabitLog = require('../models/HabitLog');
const User = require('../models/User');
const UserAchievement = require('../models/UserAchievement');
const { addDays, localDateKey, toDateKey } = require('../utils/calendarDate');
const { toDateQueryRange } = require('./analyticsDateService');
const { countPerfectWeeks, evaluateAchievement } = require('./achievementRules');
const { listScheduledDates } = require('./scheduleService');
const { calculateStreaks } = require('./streakService');

async function loadUserMetrics(userId, timeZone) {
  const today = localDateKey(new Date(), timeZone);
  const [totalCompletions, habits] = await Promise.all([
    HabitLog.countDocuments({ userId, completed: true }),
    Habit.find({ userId })
      .select('frequency scheduledDays startDate status')
      .lean()
  ]);
  const eligibleHabits = habits.filter((habit) => toDateKey(habit.startDate) <= today);
  const completedByHabit = new Map();

  if (eligibleHabits.length > 0) {
    const earliestStartDate = eligibleHabits
      .map((habit) => toDateKey(habit.startDate))
      .sort()[0];
    const logs = await HabitLog.find({
      userId,
      habitId: { $in: eligibleHabits.map((habit) => habit._id) },
      completed: true,
      completionDate: toDateQueryRange(earliestStartDate, today)
    })
      .select('habitId completionDate')
      .lean();

    for (const log of logs) {
      const habitId = log.habitId.toString();
      if (!completedByHabit.has(habitId)) {
        completedByHabit.set(habitId, new Set());
      }
      completedByHabit.get(habitId).add(toDateKey(log.completionDate));
    }
  }

  let bestStreak = 0;
  for (const habit of eligibleHabits) {
    const startDate = toDateKey(habit.startDate);
    const scheduledDates = listScheduledDates(habit, startDate, today);
    const stats = calculateStreaks(
      scheduledDates,
      [...(completedByHabit.get(habit._id.toString()) || [])],
      today
    );
    bestStreak = Math.max(bestStreak, stats.currentStreak, stats.longestStreak);
  }

  const activeHabits = habits.filter((habit) => habit.status === 'active');
  return {
    totalCompletions,
    bestStreak,
    perfectWeeks: countPerfectWeeks(activeHabits, completedByHabit, today)
  };
}

async function updateAchievementProgress(userId, achievement, evaluation, unlockedAt) {
  const filter = {
    userId,
    achievementId: achievement._id,
    status: { $ne: 'unlocked' }
  };
  const setFields = evaluation.eligible
    ? { status: 'unlocked', progress: 100, unlockedAt }
    : { status: 'locked', progress: evaluation.progress };
  const update = {
    $set: setFields,
    $setOnInsert: { userId, achievementId: achievement._id }
  };

  try {
    const record = await UserAchievement.findOneAndUpdate(filter, update, {
      returnDocument: 'after',
      upsert: true,
      runValidators: true,
      setDefaultsOnInsert: true
    });
    return {
      record,
      newlyUnlocked: evaluation.eligible && record.status === 'unlocked'
    };
  } catch (error) {
    if (error.code !== 11000) {
      throw error;
    }

    const existing = await UserAchievement.findOne({ userId, achievementId: achievement._id });
    if (!existing) {
      throw error;
    }
    if (existing.status === 'unlocked') {
      return { record: existing, newlyUnlocked: false };
    }

    const record = await UserAchievement.findOneAndUpdate(
      { userId, achievementId: achievement._id, status: { $ne: 'unlocked' } },
      { $set: setFields },
      { returnDocument: 'after', runValidators: true }
    );
    if (record) {
      return {
        record,
        newlyUnlocked: evaluation.eligible && record.status === 'unlocked'
      };
    }

    const latest = await UserAchievement.findOne({ userId, achievementId: achievement._id });
    if (latest && latest.status === 'unlocked') {
      return { record: latest, newlyUnlocked: false };
    }
    throw error;
  }
}

function toAchievementResponse(achievement, state = {}) {
  return {
    id: achievement._id,
    code: achievement.code,
    name: achievement.name,
    description: achievement.description,
    category: achievement.category,
    icon: achievement.icon,
    criteria: achievement.criteria,
    points: achievement.points,
    isActive: achievement.isActive,
    status: state.status || 'locked',
    unlockedAt: state.unlockedAt || null,
    progress: state.progress || 0
  };
}

async function evaluateUserAchievements(userId, timeZone) {
  const [metrics, achievements] = await Promise.all([
    loadUserMetrics(userId, timeZone),
    Achievement.find({ isActive: true }).sort({ code: 1 })
  ]);
  const newlyUnlockedAchievements = [];
  const evaluatedAt = new Date();

  for (const achievement of achievements) {
    const evaluation = evaluateAchievement(achievement, metrics);
    const result = await updateAchievementProgress(userId, achievement, evaluation, evaluatedAt);
    if (result.newlyUnlocked) {
      newlyUnlockedAchievements.push(
        toAchievementResponse(achievement, {
          status: 'unlocked',
          unlockedAt: result.record.unlockedAt,
          progress: result.record.progress
        })
      );
    }
  }

  return newlyUnlockedAchievements;
}

async function getAchievementDefinitions() {
  const achievements = await Achievement.find({ isActive: true })
    .sort({ code: 1 })
    .lean();
  return achievements.map((achievement) => ({
    id: achievement._id,
    code: achievement.code,
    name: achievement.name,
    description: achievement.description,
    category: achievement.category,
    icon: achievement.icon,
    criteria: achievement.criteria,
    points: achievement.points,
    isActive: achievement.isActive
  }));
}

async function getUserAchievements(userId) {
  const user = await User.findById(userId).select('timezone').lean();
  if (!user) {
    throw new ApiError(401, 'AUTH_USER_NOT_FOUND', 'The authenticated user no longer exists.');
  }

  const [achievements, records, metrics] = await Promise.all([
    Achievement.find({}).sort({ code: 1 }).lean(),
    UserAchievement.find({ userId }).lean(),
    loadUserMetrics(userId, user.timezone)
  ]);
  const recordsByAchievementId = new Map(
    records.map((record) => [record.achievementId.toString(), record])
  );

  return achievements.map((achievement) => {
    const record = recordsByAchievementId.get(achievement._id.toString());
    const evaluation = achievement.isActive
      ? evaluateAchievement(achievement, metrics)
      : { progress: record ? record.progress : 0 };
    const unlocked = record && record.status === 'unlocked';
    return toAchievementResponse(achievement, {
      status: unlocked ? 'unlocked' : 'locked',
      unlockedAt: unlocked ? record.unlockedAt : null,
      progress: unlocked ? 100 : evaluation.progress
    });
  });
}

module.exports = {
  evaluateUserAchievements,
  getAchievementDefinitions,
  getUserAchievements,
  loadUserMetrics
};
