const jwt = require('jsonwebtoken');
const ApiError = require('./ApiError');
const { jwtSecret } = require('../config/env');

function authenticate(req, _res, next) {
  const authorization = req.get('authorization');
  if (!authorization) {
    return next(new ApiError(401, 'AUTH_TOKEN_MISSING', 'A bearer token is required.'));
  }

  const match = /^Bearer\s+(\S+)$/i.exec(authorization);
  if (!match) {
    return next(new ApiError(401, 'AUTH_TOKEN_INVALID', 'The bearer token is invalid.'));
  }

  let payload;
  try {
    payload = jwt.verify(match[1], jwtSecret, { algorithms: ['HS256'] });
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return next(new ApiError(401, 'AUTH_TOKEN_EXPIRED', 'The bearer token has expired.'));
    }
    return next(new ApiError(401, 'AUTH_TOKEN_INVALID', 'The bearer token is invalid.'));
  }

  if (
    !payload ||
    typeof payload !== 'object' ||
    typeof payload.sub !== 'string' ||
    !/^[a-f\d]{24}$/i.test(payload.sub)
  ) {
    return next(new ApiError(401, 'AUTH_TOKEN_INVALID', 'The bearer token is invalid.'));
  }

  req.userId = payload.sub;
  return next();
}

module.exports = authenticate;
