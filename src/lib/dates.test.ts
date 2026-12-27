import { describe, expect, it } from 'vitest';
import { addDays, fromDateKey, getMonthGrid, getWeekDays, getYearProgress, makeDateKey, toDateKey } from './dates';

describe('date helpers', () => {
  it('creates and parses local date keys without timezone shifts', () => {
    const key = makeDateKey(2028, 1, 9);
    expect(key).toBe('2028-02-09');
    expect(toDateKey(fromDateKey(key))).toBe(key);
  });

  it('starts calendar weeks on Monday', () => {
    const week = getWeekDays(new Date(2026, 11, 27));
    expect(week).toHaveLength(7);
    expect(week[0].getDay()).toBe(1);
    expect(toDateKey(week[0])).toBe('2026-12-21');
    expect(toDateKey(week[6])).toBe('2026-12-27');
  });

  it('builds a stable 42-cell month grid with the correct number of days', () => {
    const february = getMonthGrid(2028, 1);
    expect(february).toHaveLength(42);
    expect(february.filter(Boolean)).toHaveLength(29);
    expect(toDateKey(february.find(Boolean)!)).toBe('2028-02-01');
  });

  it('adds days across month boundaries', () => {
    expect(toDateKey(addDays(new Date(2026, 11, 31), 1))).toBe('2027-01-01');
  });

  it('handles leap and future year progress', () => {
    expect(getYearProgress(2028).total).toBe(366);
    expect(getYearProgress(3000)).toMatchObject({ elapsed: 0, percentage: 0, remaining: 365 });
    expect(getYearProgress(2000)).toMatchObject({ elapsed: 366, percentage: 100, remaining: 0 });
  });
});
