const { calculateStreaks } = require('../services/streakService');
const { localDateKey } = require('../utils/calendarDate');

describe('streakService', () => {
  test('breaks a strict streak on a missed scheduled occurrence', () => {
    const result = calculateStreaks(
      ['2025-01-01', '2025-01-02', '2025-01-03', '2025-01-04', '2025-01-05'],
      ['2025-01-01', '2025-01-02', '2025-01-04', '2025-01-05'],
      '2025-01-05'
    );

    expect(result).toMatchObject({
      currentStreak: 2,
      longestStreak: 2,
      completionPercentage: 80
    });
  });

  test('does not break selected-day streaks on unscheduled gaps', () => {
    const result = calculateStreaks(
      ['2025-01-06', '2025-01-13', '2025-01-20'],
      ['2025-01-06', '2025-01-13', '2025-01-20'],
      '2025-01-20'
    );

    expect(result.currentStreak).toBe(3);
    expect(result.longestStreak).toBe(3);
  });

  test('does not let an incomplete scheduled today break the current streak', () => {
    const result = calculateStreaks(
      ['2025-01-02', '2025-01-03', '2025-01-04'],
      ['2025-01-02', '2025-01-03'],
      '2025-01-04'
    );

    expect(result.currentStreak).toBe(2);
    expect(result.longestStreak).toBe(2);
    expect(result.completionPercentage).toBeCloseTo(66.7);
  });

  test('recalculates streaks after an undone completion', () => {
    const scheduled = ['2025-01-02', '2025-01-03', '2025-01-04'];
    const completed = ['2025-01-02', '2025-01-03', '2025-01-04'];
    const beforeUndo = calculateStreaks(scheduled, completed, '2025-01-04');
    const afterUndo = calculateStreaks(
      scheduled,
      completed.filter((date) => date !== '2025-01-03'),
      '2025-01-04'
    );

    expect(beforeUndo.currentStreak).toBe(3);
    expect(afterUndo.currentStreak).toBe(1);
    expect(afterUndo.longestStreak).toBe(1);
  });

  test('uses the user timezone to determine the local as-of date', () => {
    const instant = new Date('2025-01-01T20:00:00.000Z');
    const completed = ['2025-01-02'];
    const utcToday = localDateKey(instant, 'UTC');
    const karachiToday = localDateKey(instant, 'Asia/Karachi');

    expect(utcToday).toBe('2025-01-01');
    expect(karachiToday).toBe('2025-01-02');
    expect(calculateStreaks(completed, completed, utcToday).currentStreak).toBe(0);
    expect(calculateStreaks(completed, completed, karachiToday).currentStreak).toBe(1);
  });
});
