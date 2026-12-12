const { getCurrentUser, updateCurrentUser } = require('../services/userService');
const toPublicUser = require('../utils/publicUser');

async function getProfile(req, res, next) {
  try {
    const user = await getCurrentUser(req.userId);
    return res.status(200).json({ user: toPublicUser(user) });
  } catch (error) {
    return next(error);
  }
}

async function updateProfile(req, res, next) {
  try {
    const user = await updateCurrentUser(req.userId, req.body);
    return res.status(200).json({ user: toPublicUser(user) });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getProfile,
  updateProfile
};
