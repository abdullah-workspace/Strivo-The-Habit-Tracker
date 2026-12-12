const crypto = require('crypto');

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = crypto.randomBytes(48).toString('base64');
process.env.JWT_EXPIRES_IN = '1h';
process.env.CORS_ORIGINS = 'http://localhost:5173';
process.env.MONGOMS_VERSION = '7.0.24';
process.env.MONGOMS_RESUME_DOWNLOAD = 'true';

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server-core');
const request = require('supertest');
const app = require('../app');
const User = require('../models/User');

jest.setTimeout(1200000);

let mongoServer;
let downloadLogSpy;

function expectNoSecrets(response) {
  const body = JSON.stringify(response.body);
  expect(body).not.toContain('passwordHash');
  expect(body).not.toContain(process.env.JWT_SECRET);
}

async function registerUser(overrides) {
  return request(app)
    .post('/api/auth/register')
    .send({
      name: 'Test User',
      email: 'test@example.com',
      password: 'strong-password-123',
      timezone: 'UTC',
      ...overrides
    });
}

beforeAll(async () => {
  downloadLogSpy = jest.spyOn(console, 'log').mockImplementation(() => {});
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
  await User.init();
}, 1200000);

afterEach(async () => {
  if (mongoose.connection.readyState === 1) {
    await User.deleteMany({});
  }
});

afterAll(async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  if (mongoServer) {
    await mongoServer.stop();
  }
  if (downloadLogSpy) {
    downloadLogSpy.mockRestore();
  }
});

describe('authentication API', () => {
  test('registers and logs in with a normalized email and hashed password', async () => {
    const registration = await registerUser({ email: '  Test@Example.COM  ' });

    expect(registration.status).toBe(201);
    expect(registration.body.user.email).toBe('test@example.com');
    expect(registration.body.token).toBeTruthy();
    expectNoSecrets(registration);
    const tokenPayload = jwt.verify(registration.body.token, process.env.JWT_SECRET);
    expect(tokenPayload.sub).toBe(registration.body.user.id);
    expect(tokenPayload.exp - tokenPayload.iat).toBe(60 * 60);

    const storedUser = await User.findById(registration.body.user.id).select('+passwordHash');
    expect(storedUser.passwordHash).not.toBe('strong-password-123');
    await expect(bcrypt.compare('strong-password-123', storedUser.passwordHash)).resolves.toBe(true);

    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'TEST@EXAMPLE.COM', password: 'strong-password-123' });

    expect(login.status).toBe(200);
    expect(login.body.user.email).toBe('test@example.com');
    expect(login.body.token).toBeTruthy();
    expectNoSecrets(login);
  });

  test('rejects duplicate email addresses with 409', async () => {
    await registerUser();

    const response = await registerUser({ email: 'TEST@example.com' });

    expect(response.status).toBe(409);
    expect(response.body.error.code).toBe('EMAIL_ALREADY_REGISTERED');
    expectNoSecrets(response);
  });

  test('rejects a wrong password with 401 without identifying the account', async () => {
    await registerUser();

    const response = await request(app)
      .post('/api/auth/login')
      .send({ email: 'test@example.com', password: 'incorrect-password' });

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe('INVALID_CREDENTIALS');
    expectNoSecrets(response);
  });

  test('rejects malformed or incomplete registration input with 400', async () => {
    const response = await registerUser({
      email: 'not-an-email',
      password: 'short',
      timezone: 'Mars/Phobos'
    });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
    expect(response.body.error.details.length).toBeGreaterThan(0);
    expectNoSecrets(response);
  });

  test('requires a bearer token on private endpoints', async () => {
    const authResponse = await request(app).get('/api/auth/me');
    const profileResponse = await request(app).get('/api/users/me');

    expect(authResponse.status).toBe(401);
    expect(authResponse.body.error.code).toBe('AUTH_TOKEN_MISSING');
    expect(profileResponse.status).toBe(401);
    expect(profileResponse.body.error.code).toBe('AUTH_TOKEN_MISSING');
    expectNoSecrets(authResponse);
    expectNoSecrets(profileResponse);
  });

  test('rejects invalid and expired bearer tokens with 401', async () => {
    const invalidResponse = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer invalid-token');
    const expiredToken = jwt.sign(
      { sub: '0123456789abcdef01234567' },
      process.env.JWT_SECRET,
      { expiresIn: -1 }
    );
    const expiredResponse = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${expiredToken}`);

    expect(invalidResponse.status).toBe(401);
    expect(invalidResponse.body.error.code).toBe('AUTH_TOKEN_INVALID');
    expect(expiredResponse.status).toBe(401);
    expect(expiredResponse.body.error.code).toBe('AUTH_TOKEN_EXPIRED');
    expectNoSecrets(invalidResponse);
    expectNoSecrets(expiredResponse);
  });

  test('returns and updates only the authenticated user profile fields', async () => {
    const registration = await registerUser();
    const authorization = `Bearer ${registration.body.token}`;

    const authMe = await request(app)
      .get('/api/auth/me')
      .set('Authorization', authorization);
    const profile = await request(app)
      .get('/api/users/me')
      .set('Authorization', authorization);
    const update = await request(app)
      .patch('/api/users/me')
      .set('Authorization', authorization)
      .send({ name: 'Updated Name', timezone: 'Europe/London' });

    expect(authMe.status).toBe(200);
    expect(profile.status).toBe(200);
    expect(update.status).toBe(200);
    expect(authMe.body.user.id).toBe(registration.body.user.id);
    expect(profile.body.user.email).toBe('test@example.com');
    expect(update.body.user.name).toBe('Updated Name');
    expect(update.body.user.timezone).toBe('Europe/London');
    [authMe, profile, update].forEach(expectNoSecrets);
  });

  test('rejects empty or unsupported profile updates', async () => {
    const registration = await registerUser();
    const authorization = `Bearer ${registration.body.token}`;

    const emptyUpdate = await request(app)
      .patch('/api/users/me')
      .set('Authorization', authorization)
      .send({});
    const unsupportedUpdate = await request(app)
      .patch('/api/users/me')
      .set('Authorization', authorization)
      .send({ email: 'other@example.com' });

    expect(emptyUpdate.status).toBe(400);
    expect(unsupportedUpdate.status).toBe(400);
    expectNoSecrets(emptyUpdate);
    expectNoSecrets(unsupportedUpdate);
  });

  test('accepts authenticated logout', async () => {
    const registration = await registerUser();
    const response = await request(app)
      .post('/api/auth/logout')
      .set('Authorization', `Bearer ${registration.body.token}`);

    expect(response.status).toBe(200);
    expect(response.body.message).toBe('Logged out successfully.');
    expectNoSecrets(response);
  });

  test('validates logout request bodies', async () => {
    const registration = await registerUser();
    const response = await request(app)
      .post('/api/auth/logout')
      .set('Authorization', `Bearer ${registration.body.token}`)
      .send({ unexpected: true });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
    expectNoSecrets(response);
  });
});
