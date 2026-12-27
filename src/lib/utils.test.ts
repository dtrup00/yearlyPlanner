import { describe, expect, it } from 'vitest';
import type { Expense, Goal, Habit, Investment } from '../types';
import { formatCurrency, getBestStreak, getCurrentStreak, getGoalStats, getHabitRate, getInvestmentStats, getMonthlySpending, sumExpenses } from './utils';

const habits: Habit[] = [
  { id: 'one', name: 'Walk', category: 'health', color: '#000', icon: 'activity' },
  { id: 'two', name: 'Read', category: 'learning', color: '#000', icon: 'book' },
];

const expenses: Expense[] = [
  { id: '1', title: 'Rent', date: '2026-01-01', category: 'housing', amount: 1000, notes: '' },
  { id: '2', title: 'Groceries', date: '2026-01-15', category: 'food', amount: 125.5, notes: '' },
  { id: '3', title: 'Transit', date: '2026-02-02', category: 'transport', amount: 80, notes: '' },
  { id: '4', title: 'Previous year', date: '2025-12-31', category: 'other', amount: 50, notes: '' },
];

describe('planner calculations', () => {
  it('counts a streak through today', () => {
    const today = new Date(2026, 11, 27);
    expect(getCurrentStreak(['2026-12-25', '2026-12-26', '2026-12-27'], today)).toBe(3);
  });

  it('allows a current streak to end yesterday', () => {
    const today = new Date(2026, 11, 27);
    expect(getCurrentStreak(['2026-12-25', '2026-12-26'], today)).toBe(2);
    expect(getCurrentStreak(['2026-12-24'], today)).toBe(0);
  });

  it('finds the best streak even when dates are unsorted or repeated', () => {
    expect(getBestStreak(['2026-01-03', '2026-01-01', '2026-01-02', '2026-01-02', '2026-02-01'])).toBe(3);
  });

  it('calculates weekly habit completion', () => {
    const logs = { one: ['2026-12-21', '2026-12-22'], two: ['2026-12-21'] };
    expect(getHabitRate(habits, logs, ['2026-12-21', '2026-12-22'])).toBe(75);
    expect(getHabitRate([], {}, ['2026-12-21'])).toBe(0);
  });

  it('summarizes only expenses in the requested year', () => {
    expect(getMonthlySpending(expenses, 2026).slice(0, 3)).toEqual([1125.5, 80, 0]);
    expect(sumExpenses(expenses)).toBe(1255.5);
  });

  it('summarizes annual goals and investment returns', () => {
    const goals: Goal[] = [
      { id: '1', title: 'One', targetDate: '2026-12-31', progress: 50, category: 'personal', notes: '', color: '#000' },
      { id: '2', title: 'Two', targetDate: '2026-10-01', progress: 100, category: 'health', notes: '', color: '#000' },
      { id: '3', title: 'Other year', targetDate: '2027-01-01', progress: 10, category: 'health', notes: '', color: '#000' },
    ];
    expect(getGoalStats(goals, 2026)).toMatchObject({ active: 1, completed: 1, average: 75 });

    const investments: Investment[] = [
      { id: '1', name: 'Fund', type: 'index fund', invested: 1000, currentValue: 1100, date: '2026-01-01', notes: '' },
      { id: '2', name: 'Bond', type: 'bonds', invested: 500, currentValue: 450, date: '2026-01-01', notes: '' },
    ];
    expect(getInvestmentStats(investments)).toMatchObject({ invested: 1500, currentValue: 1550, gain: 50 });
    expect(getInvestmentStats(investments).returnRate).toBeCloseTo(3.3333);
  });

  it('formats rupees with Indian digit grouping', () => {
    expect(formatCurrency(125000, 'INR')).toContain('1,25,000');
    expect(formatCurrency(125000, 'INR')).toContain('₹');
  });
});
