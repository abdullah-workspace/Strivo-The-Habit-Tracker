const { loginUser, registerUser } = require('../services/authService');
const { getCurrentUser } = require('../services/userService');
const toPublicUser = require('../utils/publicUser');

async function register(req, res, next) {
  try {
    const result = await registerUser(req.body);
    return res.status(201).json({
      token: result.token,
      user: toPublicUser(result.user)
    });
  } catch (error) {
    return next(error);
  }
}

async function login(req, res, next) {
  try {
    const result = await loginUser(req.body);
    return res.status(200).json({
      token: result.token,
      user: toPublicUser(result.user)
    });
  } catch (error) {
    return next(error);
  }
}

function logout(_req, res) {
  return res.status(200).json({ message: 'Logged out successfully.' });
}

async function me(req, res, next) {
  try {
    const user = await getCurrentUser(req.userId);
    return res.status(200).json({ user: toPublicUser(user) });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  login,
  logout,
  me,
  register
};
