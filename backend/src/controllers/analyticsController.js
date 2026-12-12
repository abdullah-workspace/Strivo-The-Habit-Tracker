const {
  getCategoryAnalytics,
  getDashboard,
  getHabitAnalytics,
  getMonthlyAnalytics,
  getWeeklyAnalytics
} = require('../services/analyticsService');

async function getDashboardSummary(req, res, next) {
  try {
    const result = await getDashboard(req.userId);
    return res.status(200).json(result);
  } catch (error) {
    return next(error);
  }
}

async function getWeeklyProgress(req, res, next) {
  try {
    const result = await getWeeklyAnalytics(req.userId, req.validatedQuery.date);
    return res.status(200).json(result);
  } catch (error) {
    return next(error);
  }
}

async function getMonthlyProgress(req, res, next) {
  try {
    const result = await getMonthlyAnalytics(req.userId, req.validatedQuery.month);
    return res.status(200).json(result);
  } catch (error) {
    return next(error);
  }
}

async function getCategoryProgress(req, res, next) {
  try {
    const result = await getCategoryAnalytics(req.userId, req.validatedQuery);
    return res.status(200).json(result);
  } catch (error) {
    return next(error);
  }
}

async function getHabitProgress(req, res, next) {
  try {
    const result = await getHabitAnalytics(
      req.userId,
      req.params.habitId,
      req.validatedQuery
    );
    return res.status(200).json(result);
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getCategoryProgress,
  getDashboardSummary,
  getHabitProgress,
  getMonthlyProgress,
  getWeeklyProgress
};
