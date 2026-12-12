const crypto = require('crypto');

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = crypto.randomBytes(48).toString('base64');
process.env.JWT_EXPIRES_IN = '1h';
process.env.CORS_ORIGINS = 'http://localhost:5173';
process.env.MONGOMS_VERSION = '7.0.24';
process.env.MONGOMS_RESUME_DOWNLOAD = 'true';

const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server-core');
const request = require('supertest');
const app = require('../app');
const Habit = require('../models/Habit');
const HabitLog = require('../models/HabitLog');
const User = require('../models/User');
const { addDays, localDateKey, weekday } = require('../utils/calendarDate');

jest.setTimeout(1200000);

const today = localDateKey(new Date(), 'UTC');
const todayWeekday = weekday(today);
let mongoServer;
let downloadLogSpy;

function authorization(user) {
  const token = jwt.sign({ sub: user._id.toString() }, process.env.JWT_SECRET, {
    expiresIn: '1h'
  });
  return `Bearer ${token}`;
}

async function createUser(email) {
  return User.create({
    name: 'Habit Test User',
    email,
    passwordHash: 'test-hash',
    timezone: 'UTC'
  });
}

function habitRequest(token, overrides) {
  return request(app)
    .post('/api/habits')
    .set('Authorization', token)
    .send({
      name: 'Read',
      category: 'Learning',
      frequency: 'daily',
      scheduledDays: [],
      startDate: today,
      ...overrides
    });
}

beforeAll(async () => {
  downloadLogSpy = jest.spyOn(console, 'log').mockImplementation(() => {});
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
  await Promise.all([User.init(), Habit.init(), HabitLog.init()]);
}, 1200000);

afterEach(async () => {
  await Promise.all([
    HabitLog.deleteMany({}),
    Habit.deleteMany({}),
    User.deleteMany({})
  ]);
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

describe('habit API', () => {
  test('creates, filters, reads, updates, changes status, and deletes owned habits', async () => {
    const user = await createUser('crud@example.com');
    const token = authorization(user);
    const created = await habitRequest(token, { description: 'Read each day' });
    const habitId = created.body.habit._id;

    expect(created.status).toBe(201);
    expect(created.body.habit.category).toBe('Learning');

    const list = await request(app)
      .get('/api/habits?status=active&category=Learning')
      .set('Authorization', token);
    const detail = await request(app)
      .get(`/api/habits/${habitId}`)
      .set('Authorization', token);
    const update = await request(app)
      .patch(`/api/habits/${habitId}`)
      .set('Authorization', token)
      .send({ name: 'Read a chapter', target: 20, targetUnit: 'pages' });

    expect(list.status).toBe(200);
    expect(list.body.habits).toHaveLength(1);
    expect(detail.body.habit.name).toBe('Read');
    expect(update.status).toBe(200);
    expect(update.body.habit.name).toBe('Read a chapter');

    const paused = await request(app)
      .patch(`/api/habits/${habitId}/status`)
      .set('Authorization', token)
      .send({ status: 'paused' });
    const pausedList = await request(app)
      .get('/api/habits?status=paused')
      .set('Authorization', token);
    expect(paused.status).toBe(200);
    expect(paused.body.habit.status).toBe('paused');
    expect(pausedList.body.habits).toHaveLength(1);

    const archived = await request(app)
      .patch(`/api/habits/${habitId}/status`)
      .set('Authorization', token)
      .send({ status: 'archived' });
    expect(archived.body.habit.status).toBe('archived');

    const reactivated = await request(app)
      .patch(`/api/habits/${habitId}/status`)
      .set('Authorization', token)
      .send({ status: 'active' });
    expect(reactivated.body.habit.status).toBe('active');

    const completion = await request(app)
      .put(`/api/habit-logs/${habitId}/${today}`)
      .set('Authorization', token)
      .send({});
    expect(completion.status).toBe(200);
    expect(await HabitLog.countDocuments({ habitId })).toBe(1);

    const deleted = await request(app)
      .delete(`/api/habits/${habitId}`)
      .set('Authorization', token);
    expect(deleted.status).toBe(204);
    expect(await Habit.findById(habitId)).toBeNull();
    expect(await HabitLog.countDocuments({ habitId })).toBe(0);
  });

  test('rejects invalid categories, schedules, statuses, and ObjectIds', async () => {
    const user = await createUser('validation@example.com');
    const token = authorization(user);
    const invalidCategory = await habitRequest(token, { category: 'health' });
    const emptySelectedDays = await habitRequest(token, {
      frequency: 'selectedDays',
      scheduledDays: []
    });
    const invalidStatus = await request(app)
      .patch('/api/habits/0123456789abcdef01234567/status')
      .set('Authorization', token)
      .send({ status: 'deleted' });
    const invalidId = await request(app)
      .get('/api/habits/not-an-object-id')
      .set('Authorization', token);

    expect(invalidCategory.status).toBe(400);
    expect(emptySelectedDays.status).toBe(400);
    expect(invalidStatus.status).toBe(400);
    expect(invalidId.status).toBe(400);
  });

  test('PATCH validates the merged schedule when changing frequency', async () => {
    const user = await createUser('schedule-update@example.com');
    const token = authorization(user);
    const created = await habitRequest(token);
    const habitId = created.body.habit._id;
    const invalidUpdate = await request(app)
      .patch(`/api/habits/${habitId}`)
      .set('Authorization', token)
      .send({ frequency: 'weekly' });
    const validUpdate = await request(app)
      .patch(`/api/habits/${habitId}`)
      .set('Authorization', token)
      .send({ frequency: 'weekly', scheduledDays: [todayWeekday] });

    expect(invalidUpdate.status).toBe(400);
    expect(validUpdate.status).toBe(200);
    expect(validUpdate.body.habit.frequency).toBe('weekly');
    expect(validUpdate.body.habit.scheduledDays).toEqual([todayWeekday]);

    const partialUpdate = await request(app)
      .patch(`/api/habits/${habitId}`)
      .set('Authorization', token)
      .send({ name: 'Weekly habit' });
    expect(partialUpdate.status).toBe(200);
    expect(partialUpdate.body.habit.scheduledDays).toEqual([todayWeekday]);
  });

  test('date view includes only active habits scheduled on or after their start date', async () => {
    const user = await createUser('date-view@example.com');
    const token = authorization(user);
    const active = await habitRequest(token);
    const paused = await habitRequest(token, { name: 'Paused' });
    const archived = await habitRequest(token, { name: 'Archived' });
    const future = await habitRequest(token, {
      name: 'Future',
      startDate: addDays(today, 1)
    });
    const selected = await habitRequest(token, {
      name: 'Not today',
      frequency: 'selectedDays',
      scheduledDays: [(todayWeekday + 1) % 7]
    });

    await request(app)
      .patch(`/api/habits/${paused.body.habit._id}/status`)
      .set('Authorization', token)
      .send({ status: 'paused' });
    await request(app)
      .patch(`/api/habits/${archived.body.habit._id}/status`)
      .set('Authorization', token)
      .send({ status: 'archived' });

    const response = await request(app)
      .get(`/api/habit-logs/date/${today}`)
      .set('Authorization', token);

    expect(response.status).toBe(200);
    expect(response.body.habits.map(({ habit }) => habit._id)).toEqual([
      active.body.habit._id
    ]);
    expect(response.body.habits[0].completed).toBe(false);
    expect(future.status).toBe(201);
    expect(selected.status).toBe(201);
  });
});

describe('habit log API', () => {
  test('upserts one completion, returns streaks, and recalculates after undo', async () => {
    const user = await createUser('completion@example.com');
    const token = authorization(user);
    const created = await habitRequest(token);
    const habitId = created.body.habit._id;
    const first = await request(app)
      .put(`/api/habit-logs/${habitId}/${today}`)
      .set('Authorization', token)
      .send({ actualValue: 5, notes: 'First entry' });
    const correction = await request(app)
      .put(`/api/habit-logs/${habitId}/${today}`)
      .set('Authorization', token)
      .send({ actualValue: 7 });

    expect(first.status).toBe(200);
    expect(first.body.streak).toMatchObject({
      currentStreak: 1,
      longestStreak: 1,
      completionPercentage: 100
    });
    expect(correction.status).toBe(200);
    expect(await HabitLog.countDocuments({ userId: user._id, habitId })).toBe(1);
    expect(correction.body.log.actualValue).toBe(7);
    expect(correction.body.log.notes).toBe('First entry');

    const undo = await request(app)
      .delete(`/api/habit-logs/${habitId}/${today}`)
      .set('Authorization', token);
    expect(undo.status).toBe(200);
    expect(undo.body.streak.currentStreak).toBe(0);
    expect(undo.body.streak.longestStreak).toBe(0);
    expect(await HabitLog.countDocuments({ userId: user._id, habitId })).toBe(0);
  });

  test('rejects invalid dates and completion on an unscheduled date', async () => {
    const user = await createUser('unscheduled@example.com');
    const token = authorization(user);
    const created = await habitRequest(token, {
      frequency: 'selectedDays',
      scheduledDays: [(todayWeekday + 1) % 7]
    });
    const invalidDate = await request(app)
      .put(`/api/habit-logs/${created.body.habit._id}/2025-02-30`)
      .set('Authorization', token)
      .send({});
    const unscheduled = await request(app)
      .put(`/api/habit-logs/${created.body.habit._id}/${today}`)
      .set('Authorization', token)
      .send({});
    const invalidBody = await request(app)
      .put(`/api/habit-logs/${created.body.habit._id}/${addDays(today, 1)}`)
      .set('Authorization', token)
      .send({ actualValue: -1 });

    expect(invalidDate.status).toBe(400);
    expect(unscheduled.status).toBe(400);
    expect(invalidBody.status).toBe(400);
    expect(unscheduled.body.error.code).toBe('HABIT_NOT_SCHEDULED');
    expect(await HabitLog.countDocuments({ userId: user._id })).toBe(0);
  });

  test('does not expose another user’s habits or completions', async () => {
    const owner = await createUser('owner@example.com');
    const otherUser = await createUser('other@example.com');
    const ownerToken = authorization(owner);
    const otherToken = authorization(otherUser);
    const created = await habitRequest(ownerToken);
    const habitId = created.body.habit._id;
    await request(app)
      .put(`/api/habit-logs/${habitId}/${today}`)
      .set('Authorization', ownerToken)
      .send({});

    const habitResponse = await request(app)
      .get(`/api/habits/${habitId}`)
      .set('Authorization', otherToken);
    const historyResponse = await request(app)
      .get('/api/habit-logs')
      .set('Authorization', otherToken);
    const dateResponse = await request(app)
      .get(`/api/habit-logs/date/${today}`)
      .set('Authorization', otherToken);
    const completionResponse = await request(app)
      .put(`/api/habit-logs/${habitId}/${today}`)
      .set('Authorization', otherToken)
      .send({});
    const undoResponse = await request(app)
      .delete(`/api/habit-logs/${habitId}/${today}`)
      .set('Authorization', otherToken);

    expect(habitResponse.status).toBe(404);
    expect(historyResponse.body.logs).toHaveLength(0);
    expect(dateResponse.body.habits).toHaveLength(0);
    expect(completionResponse.status).toBe(404);
    expect(undoResponse.status).toBe(404);
  });

  test('paginates date-filtered history and returns daily activity for a month', async () => {
    const user = await createUser('history@example.com');
    const token = authorization(user);
    const yesterday = addDays(today, -1);
    const created = await habitRequest(token, { startDate: yesterday });
    const habitId = created.body.habit._id;
    await request(app)
      .put(`/api/habit-logs/${habitId}/${yesterday}`)
      .set('Authorization', token)
      .send({});
    await request(app)
      .put(`/api/habit-logs/${habitId}/${today}`)
      .set('Authorization', token)
      .send({});

    const history = await request(app)
      .get(`/api/habit-logs?from=${today}&to=${today}&page=1&limit=1`)
      .set('Authorization', token);
    const invalidLimit = await request(app)
      .get('/api/habit-logs?limit=101')
      .set('Authorization', token);
    const invalidRange = await request(app)
      .get(`/api/habit-logs?from=${today}&to=${yesterday}`)
      .set('Authorization', token);
    const calendar = await request(app)
      .get(`/api/habit-logs/calendar?month=${today.slice(0, 7)}`)
      .set('Authorization', token);
    const todayActivity = calendar.body.days.find((day) => day.date === today);

    expect(history.status).toBe(200);
    expect(history.body.logs).toHaveLength(1);
    expect(history.body.pagination).toMatchObject({ page: 1, limit: 1, total: 1 });
    expect(invalidLimit.status).toBe(400);
    expect(invalidRange.status).toBe(400);
    expect(calendar.status).toBe(200);
    expect(todayActivity.completedCount).toBe(1);
  });
});
