const User = require('../models/User');
const ApiError = require('../middleware/ApiError');

async function findCurrentUser(userId) {
  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(401, 'AUTH_USER_NOT_FOUND', 'The authenticated user no longer exists.');
  }
  return user;
}

async function getCurrentUser(userId) {
  return findCurrentUser(userId);
}

async function updateCurrentUser(userId, profile) {
  const user = await findCurrentUser(userId);

  if (profile.name !== undefined) {
    user.name = profile.name;
  }
  if (profile.timezone !== undefined) {
    user.timezone = profile.timezone;
  }

  await user.save();
  return user;
}

module.exports = {
  getCurrentUser,
  updateCurrentUser
};
