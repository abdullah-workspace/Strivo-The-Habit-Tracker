const {
  getAchievementDefinitions,
  getUserAchievements
} = require('../services/achievementService');

async function listAchievementDefinitions(_req, res, next) {
  try {
    const achievements = await getAchievementDefinitions();
    return res.status(200).json({ achievements });
  } catch (error) {
    return next(error);
  }
}

async function listUserAchievements(req, res, next) {
  try {
    const achievements = await getUserAchievements(req.userId);
    return res.status(200).json({ achievements });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  listAchievementDefinitions,
  listUserAchievements
};
