const { countPerfectWeeks, evaluateAchievement } = require('../services/achievementRules');

describe('achievement rules', () => {
  test.each([
    ['FIRST_STEP', { type: 'completions', threshold: 1 }, 'totalCompletions', 0, 1],
    ['GETTING_STARTED', { type: 'completions', threshold: 5 }, 'totalCompletions', 4, 5],
    ['SEVEN_DAY_WARRIOR', { type: 'streak', threshold: 7 }, 'bestStreak', 6, 7],
    ['CONSISTENCY_PRO', { type: 'streak', threshold: 30 }, 'bestStreak', 29, 30],
    ['GOAL_CRUSHER', { type: 'completions', threshold: 100 }, 'totalCompletions', 99, 100],
    ['HABIT_MASTER', { type: 'completions', threshold: 250 }, 'totalCompletions', 249, 250],
    ['PERFECT_WEEK', { type: 'perfectWeek', threshold: 1 }, 'perfectWeeks', 0, 1]
  ])('%s evaluates just below and at its threshold', (_code, criteria, metric, before, at) => {
    const definition = { code: _code, criteria };
    const beforeResult = evaluateAchievement(definition, {
      totalCompletions: 0,
      bestStreak: 0,
      perfectWeeks: 0,
      [metric]: before
    });
    const atResult = evaluateAchievement(definition, {
      totalCompletions: 0,
      bestStreak: 0,
      perfectWeeks: 0,
      [metric]: at
    });

    expect(beforeResult.eligible).toBe(false);
    expect(atResult.eligible).toBe(true);
    expect(atResult.progress).toBe(100);
  });

  test('uses the maximum completed streak for streak achievements', () => {
    expect(evaluateAchievement(
      { code: 'SEVEN_DAY_WARRIOR', criteria: { type: 'streak', threshold: 7 } },
      { totalCompletions: 0, bestStreak: 7, perfectWeeks: 0 }
    )).toEqual({ eligible: true, progress: 100 });
  });

  test('counts a perfect full prior week and rejects missed or partial weeks', () => {
    const habit = {
      _id: 'daily',
      frequency: 'daily',
      scheduledDays: [],
      startDate: '2025-01-06'
    };
    const weekDates = [
      '2025-01-06',
      '2025-01-07',
      '2025-01-08',
      '2025-01-09',
      '2025-01-10',
      '2025-01-11',
      '2025-01-12'
    ];
    const complete = new Map([['daily', new Set(weekDates)]]);
    const missedOne = new Map([['daily', new Set(weekDates.slice(1))]]);
    const partialCurrentWeek = new Map([[
      'daily',
      new Set(['2025-01-13', '2025-01-14', '2025-01-15'])
    ]]);

    expect(countPerfectWeeks([habit], complete, '2025-01-15')).toBe(1);
    expect(countPerfectWeeks([habit], missedOne, '2025-01-15')).toBe(0);
    expect(countPerfectWeeks([habit], partialCurrentWeek, '2025-01-15')).toBe(0);
  });
});
