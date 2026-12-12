const { isScheduled, listScheduledDates } = require('../services/scheduleService');

describe('scheduleService', () => {
  test('schedules every day from the habit start date across month and year boundaries', () => {
    const habit = {
      frequency: 'daily',
      scheduledDays: [],
      startDate: '2024-12-31'
    };

    expect(listScheduledDates(habit, '2024-12-30', '2025-01-02')).toEqual([
      '2024-12-31',
      '2025-01-01',
      '2025-01-02'
    ]);
    expect(isScheduled(habit, '2024-12-30')).toBe(false);
  });

  test('schedules selected weekdays while leaving gaps unscheduled', () => {
    const habit = {
      frequency: 'selectedDays',
      scheduledDays: [1, 3, 5],
      startDate: '2025-01-03'
    };

    expect(listScheduledDates(habit, '2025-01-03', '2025-01-08')).toEqual([
      '2025-01-03',
      '2025-01-06',
      '2025-01-08'
    ]);
    expect(isScheduled(habit, '2025-01-05')).toBe(false);
  });

  test('schedules configured weekly weekdays each week', () => {
    const habit = {
      frequency: 'weekly',
      scheduledDays: [2, 4],
      startDate: '2025-02-03'
    };

    expect(listScheduledDates(habit, '2025-02-03', '2025-02-16')).toEqual([
      '2025-02-04',
      '2025-02-06',
      '2025-02-11',
      '2025-02-13'
    ]);
  });
});
