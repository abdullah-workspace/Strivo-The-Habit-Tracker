const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../middleware/ApiError');
const { jwtExpiresIn, jwtSecret } = require('../config/env');

const PASSWORD_HASH_ROUNDS = 12;

function createToken(userId) {
  return jwt.sign(
    { sub: userId.toString() },
    jwtSecret,
    { algorithm: 'HS256', expiresIn: jwtExpiresIn }
  );
}

async function registerUser({ name, email, password, timezone }) {
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new ApiError(409, 'EMAIL_ALREADY_REGISTERED', 'An account with this email already exists.');
  }

  const passwordHash = await bcrypt.hash(password, PASSWORD_HASH_ROUNDS);
  const user = await User.create({ name, email, passwordHash, timezone });
  return { token: createToken(user._id), user };
}

async function loginUser({ email, password }) {
  const user = await User.findOne({ email }).select('+passwordHash');
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new ApiError(401, 'INVALID_CREDENTIALS', 'Email or password is incorrect.');
  }

  return { token: createToken(user._id), user };
}

module.exports = {
  loginUser,
  registerUser
};
