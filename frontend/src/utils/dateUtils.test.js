import { describe, expect, test } from 'vitest';
import { getDateInTimezone } from './dateUtils';

describe('getDateInTimezone', () => {
  test('returns the calendar date in the requested timezone', () => {
    const instant = new Date('2026-02-01T22:00:00.000Z');

    expect(getDateInTimezone('UTC', instant)).toBe('2026-02-01');
    expect(getDateInTimezone('Asia/Karachi', instant)).toBe('2026-02-02');
  });
});
