process.env.CORS_ORIGINS = 'http://localhost:5173';

const request = require('supertest');
const app = require('../app');
const mongoose = require('mongoose');
const User = require('../models/User');
const Habit = require('../models/Habit');
const HabitLog = require('../models/HabitLog');
const Achievement = require('../models/Achievement');
const UserAchievement = require('../models/UserAchievement');

describe('health API', () => {
  test('returns API and MongoDB connection state', async () => {
    const response = await request(app).get('/api/health');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      status: 'ok',
      database: { status: 'disconnected' }
    });
  });

  test('includes CORS headers for an allowlisted origin', async () => {
    const response = await request(app)
      .get('/api/health')
      .set('Origin', 'http://localhost:5173');

    expect(response.status).toBe(200);
    expect(response.headers['access-control-allow-origin']).toBe('http://localhost:5173');
  });

  test('rejects an origin outside the allowlist', async () => {
    const response = await request(app)
      .get('/api/health')
      .set('Origin', 'https://unlisted.example');

    expect(response.status).toBe(403);
    expect(response.body.error.code).toBe('CORS_ORIGIN_DENIED');
  });
});

describe('Prometheus metrics', () => {
  test('exposes HTTP metrics in Prometheus text format', async () => {
    await request(app).get('/api/health');
    const response = await request(app).get('/metrics');

    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toContain('text/plain');
    expect(response.text).toContain('strivo_http_requests_total');
    expect(response.text).toContain('strivo_http_request_duration_seconds');
  });
});

describe('Mongoose models', () => {
  test('defines the required database indexes', () => {
    const indexDefinitions = (model) =>
      model.schema.indexes().map(([keys, options]) => ({
        keys,
        unique: options.unique === true
      }));

    expect(indexDefinitions(User)).toEqual(
      expect.arrayContaining([
        { keys: { email: 1 }, unique: true },
        { keys: { createdAt: 1 }, unique: false }
      ])
    );
    expect(indexDefinitions(Habit)).toEqual(
      expect.arrayContaining([
        { keys: { userId: 1, status: 1 }, unique: false },
        { keys: { userId: 1, startDate: 1 }, unique: false }
      ])
    );
    expect(indexDefinitions(HabitLog)).toEqual(
      expect.arrayContaining([
        { keys: { habitId: 1, completionDate: 1 }, unique: true },
        { keys: { userId: 1, completionDate: 1 }, unique: false },
        { keys: { habitId: 1, completed: 1 }, unique: false }
      ])
    );
    expect(indexDefinitions(Achievement)).toEqual(
      expect.arrayContaining([{ keys: { code: 1 }, unique: true }])
    );
    expect(indexDefinitions(UserAchievement)).toEqual(
      expect.arrayContaining([
        { keys: { userId: 1, achievementId: 1 }, unique: true }
      ])
    );
  });

  test('keeps the password hash out of serialized user objects', () => {
    const user = new User({
      name: 'Example',
      email: 'example@example.com',
      passwordHash: 'not-for-responses',
      timezone: 'UTC'
    });

    expect(user.toJSON()).not.toHaveProperty('passwordHash');
    expect(User.schema.path('passwordHash').options.select).toBe(false);
  });

  test('references the expected collection models', () => {
    expect(Habit.schema.path('userId').options.ref).toBe('User');
    expect(HabitLog.schema.path('userId').options.ref).toBe('User');
    expect(HabitLog.schema.path('habitId').options.ref).toBe('Habit');
    expect(UserAchievement.schema.path('userId').options.ref).toBe('User');
    expect(UserAchievement.schema.path('achievementId').options.ref).toBe('Achievement');
    expect(mongoose.connection.readyState).toBe(0);
  });
});
