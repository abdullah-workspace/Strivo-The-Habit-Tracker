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
const Achievement = require('../models/Achievement');
const Habit = require('../models/Habit');
const HabitLog = require('../models/HabitLog');
const User = require('../models/User');
const UserAchievement = require('../models/UserAchievement');
const { localDateKey, toUtcDate } = require('../utils/calendarDate');

jest.setTimeout(1200000);

const today = localDateKey(new Date(), 'UTC');
let mongoServer;
let downloadLogSpy;

const achievementDefinitions = [
  {
    code: 'FIRST_STEP',
    name: 'First Step',
    description: 'Complete your first habit check-in.',
    category: 'milestone',
    icon: 'check-circle',
    criteria: { type: 'completions', threshold: 1 },
    points: 10,
    isActive: true
  },
  {
    code: 'GETTING_STARTED',
    name: 'Getting Started',
    description: 'Complete five total habit check-ins.',
    category: 'milestone',
    icon: 'flag',
    criteria: { type: 'completions', threshold: 5 },
    points: 25,
    isActive: true
  },
  {
    code: 'SEVEN_DAY_WARRIOR',
    name: '7-Day Warrior',
    description: 'Reach a seven-day current or longest streak.',
    category: 'streak',
    icon: 'flame',
    criteria: { type: 'streak', threshold: 7 },
    points: 50,
    isActive: true
  },
  {
    code: 'CONSISTENCY_PRO',
    name: 'Consistency Pro',
    description: 'Reach a thirty-day current or longest streak.',
    category: 'streak',
    icon: 'award',
    criteria: { type: 'streak', threshold: 30 },
    points: 100,
    isActive: true
  },
  {
    code: 'PERFECT_WEEK',
    name: 'Perfect Week',
    description: 'Complete every scheduled habit for one complete calendar week.',
    category: 'consistency',
    icon: 'calendar-check',
    criteria: { type: 'perfectWeek', threshold: 1 },
    points: 75,
    isActive: true
  },
  {
    code: 'GOAL_CRUSHER',
    name: 'Goal Crusher',
    description: 'Reach 100 total habit completions.',
    category: 'milestone',
    icon: 'target',
    criteria: { type: 'completions', threshold: 100 },
    points: 150,
    isActive: true
  },
  {
    code: 'HABIT_MASTER',
    name: 'Habit Master',
    description: 'Reach 250 total habit completions.',
    category: 'milestone',
    icon: 'trophy',
    criteria: { type: 'completions', threshold: 250 },
    points: 250,
    isActive: true
  }
];

function authorization(user) {
  const token = jwt.sign({ sub: user._id.toString() }, process.env.JWT_SECRET, {
    expiresIn: '1h'
  });
  return `Bearer ${token}`;
}

async function createUser(email, timezone = 'UTC') {
  return User.create({
    name: 'Analytics Test User',
    email,
    passwordHash: 'test-hash',
    timezone
  });
}

function habitRequest(token, overrides = {}) {
  return request(app)
    .post('/api/habits')
    .set('Authorization', token)
    .send({
      name: 'Daily reading',
      category: 'Learning',
      frequency: 'daily',
      scheduledDays: [],
      startDate: '2025-03-01',
      ...overrides
    });
}

async function seedAchievementRules() {
  return Achievement.insertMany(achievementDefinitions);
}

beforeAll(async () => {
  downloadLogSpy = jest.spyOn(console, 'log').mockImplementation(() => {});
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
  await Promise.all([
    User.init(),
    Habit.init(),
    HabitLog.init(),
    Achievement.init(),
    UserAchievement.init()
  ]);
}, 1200000);

afterEach(async () => {
  await Promise.all([
    UserAchievement.deleteMany({}),
    HabitLog.deleteMany({}),
    Habit.deleteMany({}),
    Achievement.deleteMany({}),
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

describe('analytics API', () => {
  test('returns zero-valued dashboard and analytics objects for empty data', async () => {
    const user = await createUser('empty-analytics@example.com');
    const token = authorization(user);
    const [dashboard, weekly, monthly, categories] = await Promise.all([
      request(app).get('/api/analytics/dashboard').set('Authorization', token),
      request(app)
        .get('/api/analytics/weekly?date=2024-12-31')
        .set('Authorization', token),
      request(app)
        .get('/api/analytics/monthly?month=2024-02')
        .set('Authorization', token),
      request(app)
        .get('/api/analytics/categories?from=2024-12-30&to=2025-01-02')
        .set('Authorization', token)
    ]);

    expect(dashboard.status).toBe(200);
    expect(dashboard.body).toMatchObject({
      activeHabitCount: 0,
      completedToday: 0,
      todayCompletionPercentage: 0,
      streakHighlights: {
        currentStreak: 0,
        longestStreak: 0,
        current: [],
        longest: []
      },
      recentActivity: [],
      upcomingScheduledHabits: []
    });
    expect(dashboard.body.weeklyProgress.completionPercentage).toBe(0);
    expect(dashboard.body.monthlyProgress.completionPercentage).toBe(0);

    expect(weekly.status).toBe(200);
    expect(weekly.body.week).toEqual({ startDate: '2024-12-30', endDate: '2025-01-05' });
    expect(weekly.body.days).toHaveLength(7);
    expect(weekly.body.days.every((day) => day.scheduledCount === 0)).toBe(true);

    expect(monthly.status).toBe(200);
    expect(monthly.body.days).toHaveLength(29);
    expect(monthly.body.scheduledCount).toBe(0);
    expect(monthly.body.completedCount).toBe(0);

    expect(categories.status).toBe(200);
    expect(categories.body.categories).toHaveLength(8);
    expect(categories.body.categories.every((category) => (
      category.habitCount === 0 &&
      category.scheduledCount === 0 &&
      category.completedCount === 0 &&
      category.completionPercentage === 0
    ))).toBe(true);

    const missingHabit = await request(app)
      .get('/api/analytics/habits/0123456789abcdef01234567')
      .set('Authorization', token);
    const invalidRange = await request(app)
      .get('/api/analytics/categories?from=2025-01-01')
      .set('Authorization', token);
    expect(missingHabit.status).toBe(404);
    expect(invalidRange.status).toBe(400);
  });

  test('uses only owner data for weekly, monthly, category, dashboard, and habit analytics', async () => {
    const owner = await createUser('analytics-owner@example.com');
    const otherUser = await createUser('analytics-other@example.com');
    const ownerToken = authorization(owner);
    const otherToken = authorization(otherUser);
    const created = await habitRequest(ownerToken, {
      name: 'Historical reading',
      category: 'Learning',
      startDate: '2025-03-01'
    });
    const habitId = created.body.habit._id;

    for (const date of ['2025-03-03', '2025-03-05']) {
      const completion = await request(app)
        .put(`/api/habit-logs/${habitId}/${date}`)
        .set('Authorization', ownerToken)
        .send({});
      expect(completion.status).toBe(200);
    }

    const [weekly, monthly, categories, habitAnalytics, dashboard] = await Promise.all([
      request(app)
        .get('/api/analytics/weekly?date=2025-03-05')
        .set('Authorization', ownerToken),
      request(app)
        .get('/api/analytics/monthly?month=2025-03')
        .set('Authorization', ownerToken),
      request(app)
        .get('/api/analytics/categories?from=2025-03-03&to=2025-03-05')
        .set('Authorization', ownerToken),
      request(app)
        .get(`/api/analytics/habits/${habitId}?from=2025-03-03&to=2025-03-05`)
        .set('Authorization', ownerToken),
      request(app).get('/api/analytics/dashboard').set('Authorization', ownerToken)
    ]);

    expect(weekly.body.week).toEqual({ startDate: '2025-03-03', endDate: '2025-03-09' });
    expect(weekly.body).toMatchObject({
      scheduledCount: 7,
      completedCount: 2,
      completionPercentage: 28.6
    });
    expect(weekly.body.days.find((day) => day.date === '2025-03-05').completedCount).toBe(1);

    expect(monthly.body.days).toHaveLength(31);
    expect(monthly.body).toMatchObject({
      scheduledCount: 31,
      completedCount: 2
    });

    const learning = categories.body.categories.find((category) => category.category === 'Learning');
    expect(learning).toMatchObject({
      habitCount: 1,
      scheduledCount: 3,
      completedCount: 2,
      completionPercentage: 66.7
    });

    expect(habitAnalytics.status).toBe(200);
    expect(habitAnalytics.body).toMatchObject({
      scheduledCount: 3,
      completedCount: 2,
      completionPercentage: 66.7,
      streak: { longestStreak: 1 }
    });
    expect(habitAnalytics.body.history).toHaveLength(2);
    expect(dashboard.body.activeHabitCount).toBe(1);
    expect(dashboard.body.recentActivity).toHaveLength(2);

    const [otherDashboard, otherCategories, otherHabit] = await Promise.all([
      request(app).get('/api/analytics/dashboard').set('Authorization', otherToken),
      request(app)
        .get('/api/analytics/categories')
        .set('Authorization', otherToken),
      request(app)
        .get(`/api/analytics/habits/${habitId}`)
        .set('Authorization', otherToken)
    ]);
    expect(otherDashboard.body.activeHabitCount).toBe(0);
    expect(otherDashboard.body.recentActivity).toHaveLength(0);
    expect(otherCategories.body.categories.every((category) => category.completedCount === 0)).toBe(true);
    expect(otherHabit.status).toBe(404);
  });
});

describe('achievement API and completion integration', () => {
  test('awards active rules once, returns new unlocks, and never revokes on undo', async () => {
    const user = await createUser('achievement-owner@example.com');
    const otherUser = await createUser('achievement-other@example.com');
    const token = authorization(user);
    const otherToken = authorization(otherUser);
    await seedAchievementRules();

    const definitions = await request(app)
      .get('/api/achievements')
      .set('Authorization', token);
    expect(definitions.status).toBe(200);
    expect(definitions.body.achievements).toHaveLength(7);

    const habits = await Promise.all(Array.from({ length: 5 }, (_value, index) => Habit.create({
      userId: user._id,
      name: `Habit ${index + 1}`,
      category: 'Health',
      frequency: 'daily',
      scheduledDays: [],
      startDate: toUtcDate(today),
      status: 'active'
    })));
    await HabitLog.insertMany(habits.slice(0, 4).map((habit) => ({
      userId: user._id,
      habitId: habit._id,
      completionDate: toUtcDate(today),
      completed: true
    })));

    const simultaneousCompletions = await Promise.all([
      request(app)
        .put(`/api/habit-logs/${habits[4]._id}/${today}`)
        .set('Authorization', token)
        .send({}),
      request(app)
        .put(`/api/habit-logs/${habits[4]._id}/${today}`)
        .set('Authorization', token)
        .send({})
    ]);
    expect(simultaneousCompletions.map((response) => response.status)).toEqual([200, 200]);
    expect(await HabitLog.countDocuments({ userId: user._id })).toBe(5);

    const newUnlocks = simultaneousCompletions.flatMap(
      (response) => response.body.newlyUnlockedAchievements
    );
    expect(newUnlocks.map((achievement) => achievement.code).sort()).toEqual([
      'FIRST_STEP',
      'GETTING_STARTED'
    ]);
    expect(await UserAchievement.countDocuments({ userId: user._id })).toBe(7);

    const beforeUndo = await request(app)
      .get('/api/achievements/me')
      .set('Authorization', token);
    const unlockedBeforeUndo = beforeUndo.body.achievements.filter(
      (achievement) => achievement.status === 'unlocked'
    );
    const originalUnlockDates = new Map(
      unlockedBeforeUndo.map((achievement) => [achievement.code, achievement.unlockedAt])
    );
    expect(unlockedBeforeUndo.map((achievement) => achievement.code).sort()).toEqual([
      'FIRST_STEP',
      'GETTING_STARTED'
    ]);

    const repeatedCompletion = await request(app)
      .put(`/api/habit-logs/${habits[4]._id}/${today}`)
      .set('Authorization', token)
      .send({});
    expect(repeatedCompletion.status).toBe(200);
    expect(repeatedCompletion.body.newlyUnlockedAchievements).toEqual([]);
    expect(await HabitLog.countDocuments({ userId: user._id })).toBe(5);
    expect(await UserAchievement.countDocuments({ userId: user._id })).toBe(7);

    const undo = await request(app)
      .delete(`/api/habit-logs/${habits[4]._id}/${today}`)
      .set('Authorization', token);
    expect(undo.status).toBe(200);
    expect(undo.body.newlyUnlockedAchievements).toEqual([]);

    const afterUndo = await request(app)
      .get('/api/achievements/me')
      .set('Authorization', token);
    const unlockedAfterUndo = afterUndo.body.achievements.filter(
      (achievement) => achievement.status === 'unlocked'
    );
    expect(unlockedAfterUndo.map((achievement) => achievement.code).sort()).toEqual([
      'FIRST_STEP',
      'GETTING_STARTED'
    ]);
    expect(new Map(unlockedAfterUndo.map((achievement) => [
      achievement.code,
      achievement.unlockedAt
    ]))).toEqual(originalUnlockDates);
    expect(unlockedAfterUndo.every((achievement) => achievement.progress === 100)).toBe(true);

    const otherAchievements = await request(app)
      .get('/api/achievements/me')
      .set('Authorization', otherToken);
    expect(otherAchievements.body.achievements.every((achievement) => (
      achievement.status === 'locked' &&
      achievement.unlockedAt === null
    ))).toBe(true);
  });
});
