const {
  buildCategoryProgress,
  buildDailyProgress,
  summarizeProgress
} = require('../services/analyticsCalculations');
const {
  getDefaultRange,
  getMonthRange,
  getWeekRange
} = require('../services/analyticsDateService');
const { localDateKey } = require('../utils/calendarDate');

describe('analytics date ranges', () => {
  test('builds Monday-to-Sunday weeks across a year boundary', () => {
    expect(getWeekRange('2024-12-31')).toMatchObject({
      startDate: '2024-12-30',
      endDate: '2025-01-05',
      dates: [
        '2024-12-30',
        '2024-12-31',
        '2025-01-01',
        '2025-01-02',
        '2025-01-03',
        '2025-01-04',
        '2025-01-05'
      ]
    });
  });

  test('builds leap-year month dates and a rolling default range', () => {
    expect(getMonthRange('2024-02').dates).toHaveLength(29);
    expect(getMonthRange('2025-01').dates[0]).toBe('2025-01-01');
    expect(getMonthRange('2025-01').dates[30]).toBe('2025-01-31');
    expect(getDefaultRange('2025-01-31')).toEqual({
      startDate: '2025-01-02',
      endDate: '2025-01-31'
    });
  });

  test('anchors default calendar ranges to the user timezone', () => {
    const instant = new Date('2024-12-29T20:30:00.000Z');
    const utcDate = localDateKey(instant, 'UTC');
    const karachiDate = localDateKey(instant, 'Asia/Karachi');

    expect(utcDate).toBe('2024-12-29');
    expect(karachiDate).toBe('2024-12-30');
    expect(getWeekRange(utcDate).startDate).toBe('2024-12-23');
    expect(getWeekRange(karachiDate).startDate).toBe('2024-12-30');
  });
});

describe('analytics calculations', () => {
  test('returns zero-valued daily, summary, and category progress for empty data', () => {
    const dates = ['2025-01-01', '2025-01-02'];
    const daily = buildDailyProgress([], [], dates);
    const categories = buildCategoryProgress([], [], dates, ['Health', 'Learning']);

    expect(daily).toEqual([
      { date: '2025-01-01', scheduledCount: 0, completedCount: 0, completionPercentage: 0 },
      { date: '2025-01-02', scheduledCount: 0, completedCount: 0, completionPercentage: 0 }
    ]);
    expect(summarizeProgress(daily)).toEqual({
      scheduledCount: 0,
      completedCount: 0,
      completionPercentage: 0
    });
    expect(categories).toEqual([
      {
        category: 'Health',
        habitCount: 0,
        scheduledCount: 0,
        completedCount: 0,
        completionPercentage: 0
      },
      {
        category: 'Learning',
        habitCount: 0,
        scheduledCount: 0,
        completedCount: 0,
        completionPercentage: 0
      }
    ]);
  });

  test('counts only scheduled completed occurrences in daily and category totals', () => {
    const habits = [
      {
        _id: 'habit-daily',
        category: 'Health',
        frequency: 'daily',
        scheduledDays: [],
        startDate: new Date('2025-01-01T00:00:00.000Z')
      },
      {
        _id: 'habit-monday',
        category: 'Health',
        frequency: 'selectedDays',
        scheduledDays: [1],
        startDate: new Date('2025-01-01T00:00:00.000Z')
      }
    ];
    const logs = [{
      habitId: 'habit-daily',
      completionDate: new Date('2025-01-06T00:00:00.000Z'),
      completed: true
    }];
    const dates = ['2025-01-06', '2025-01-07'];

    expect(buildDailyProgress(habits, logs, dates)).toEqual([
      { date: '2025-01-06', scheduledCount: 2, completedCount: 1, completionPercentage: 50 },
      { date: '2025-01-07', scheduledCount: 1, completedCount: 0, completionPercentage: 0 }
    ]);
    expect(buildCategoryProgress(habits, logs, dates, ['Health'])[0]).toMatchObject({
      habitCount: 2,
      scheduledCount: 3,
      completedCount: 1,
      completionPercentage: 33.3
    });
  });
});
