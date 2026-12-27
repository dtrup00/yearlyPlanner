import type { Expense, Goal, Habit, Investment } from '../types';
import { addDays, fromDateKey, isSameMonth, toDateKey } from './dates';

export function createId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function formatCurrency(amount: number, currency = 'USD', compact = false): string {
  return new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: compact ? 1 : 2,
    minimumFractionDigits: compact ? 0 : 2,
    notation: compact ? 'compact' : 'standard',
  }).format(amount);
}

export function getCurrentStreak(dates: string[], today = new Date()): number {
  const completed = new Set(dates);
  let cursor = today;
  if (!completed.has(toDateKey(cursor))) cursor = addDays(cursor, -1);

  let streak = 0;
  while (completed.has(toDateKey(cursor))) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

export function getBestStreak(dates: string[]): number {
  const sorted = [...new Set(dates)].sort();
  let best = 0;
  let current = 0;
  let previous: string | undefined;

  sorted.forEach((date) => {
    current = previous && toDateKey(addDays(fromDateKey(previous), 1)) === date ? current + 1 : 1;
    best = Math.max(best, current);
    previous = date;
  });
  return best;
}

export function getHabitRate(habits: Habit[], logs: Record<string, string[]>, dateKeys: string[]): number {
  const possible = habits.length * dateKeys.length;
  if (!possible) return 0;
  const completed = habits.reduce(
    (total, habit) => total + dateKeys.filter((date) => logs[habit.id]?.includes(date)).length,
    0,
  );
  return Math.round((completed / possible) * 100);
}

export function getGoalStats(goals: Goal[], year: number) {
  const annual = goals.filter((goal) => fromDateKey(goal.targetDate).getFullYear() === year);
  const completed = annual.filter((goal) => goal.progress >= 100).length;
  const average = annual.length
    ? Math.round(annual.reduce((total, goal) => total + goal.progress, 0) / annual.length)
    : 0;
  return { annual, completed, average, active: annual.length - completed };
}

export function getMonthlyExpenses(expenses: Expense[], year: number, month: number): Expense[] {
  return expenses.filter((expense) => isSameMonth(expense.date, year, month));
}

export function sumExpenses(expenses: Expense[]): number {
  return expenses.reduce((total, expense) => total + Number(expense.amount), 0);
}

export function getInvestmentStats(investments: Investment[]) {
  const invested = investments.reduce((total, investment) => total + Number(investment.invested), 0);
  const currentValue = investments.reduce((total, investment) => total + Number(investment.currentValue), 0);
  const gain = currentValue - invested;
  const returnRate = invested ? (gain / invested) * 100 : 0;
  return { invested, currentValue, gain, returnRate };
}

export function getMonthlySpending(expenses: Expense[], year: number): number[] {
  return Array.from({ length: 12 }, (_, month) => sumExpenses(getMonthlyExpenses(expenses, year, month)));
}

export function getCategorySpending(expenses: Expense[]): Array<{ category: string; value: number }> {
  const totals = expenses.reduce<Record<string, number>>((result, expense) => {
    result[expense.category] = (result[expense.category] ?? 0) + Number(expense.amount);
    return result;
  }, {});
  return Object.entries(totals)
    .map(([category, value]) => ({ category, value }))
    .sort((a, b) => b.value - a.value);
}
