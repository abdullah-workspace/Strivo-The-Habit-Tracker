const {
  completeHabit,
  getMonthlyCalendar,
  getScheduledHabitsForDate,
  listHabitLogs,
  undoHabitCompletion
} = require('../services/habitLogService');

async function getHabitLogs(req, res, next) {
  try {
    const result = await listHabitLogs(req.userId, req.validatedQuery);
    return res.status(200).json(result);
  } catch (error) {
    return next(error);
  }
}

async function getHabitsForDate(req, res, next) {
  try {
    const result = await getScheduledHabitsForDate(req.userId, req.params.date);
    return res.status(200).json(result);
  } catch (error) {
    return next(error);
  }
}

async function putHabitCompletion(req, res, next) {
  try {
    const result = await completeHabit(
      req.userId,
      req.params.habitId,
      req.params.date,
      req.body
    );
    return res.status(200).json(result);
  } catch (error) {
    return next(error);
  }
}

async function deleteHabitCompletion(req, res, next) {
  try {
    const result = await undoHabitCompletion(
      req.userId,
      req.params.habitId,
      req.params.date
    );
    return res.status(200).json({
      message: 'Completion undone.',
      streak: result.streak,
      newlyUnlockedAchievements: result.newlyUnlockedAchievements
    });
  } catch (error) {
    return next(error);
  }
}

async function getCalendar(req, res, next) {
  try {
    const result = await getMonthlyCalendar(req.userId, req.validatedQuery.month);
    return res.status(200).json(result);
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  deleteHabitCompletion,
  getCalendar,
  getHabitLogs,
  getHabitsForDate,
  putHabitCompletion
};
