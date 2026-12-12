require('dotenv').config();

const jwt = require('jsonwebtoken');

const corsOrigins = (process.env.CORS_ORIGINS || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

const jwtSecret = process.env.JWT_SECRET;
const jwtExpiresIn = process.env.JWT_EXPIRES_IN;

function validateJwtConfig() {
  if (!jwtSecret) {
    throw new Error('JWT_SECRET is required.');
  }
  if (Buffer.byteLength(jwtSecret) < 32) {
    throw new Error('JWT_SECRET must be at least 32 bytes long.');
  }
  if (!jwtExpiresIn) {
    throw new Error('JWT_EXPIRES_IN is required.');
  }

  try {
    jwt.sign({ sub: 'configuration-check' }, jwtSecret, { expiresIn: jwtExpiresIn });
  } catch (error) {
    throw new Error(`JWT_EXPIRES_IN is invalid: ${error.message}`);
  }
}

module.exports = {
  corsOrigins,
  jwtExpiresIn,
  jwtSecret,
  mongodbUri: process.env.MONGODB_URI,
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 3000,
  validateJwtConfig
};
