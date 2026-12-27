import { describe, expect, it } from 'vitest';
import { createEmptyData, createSampleData, migrateStoredWorkspace, validatePlannerData } from './initialData';

describe('planner data', () => {
  it('creates a complete sample workspace', () => {
    const data = createSampleData();
    expect(data.events.length).toBeGreaterThan(0);
    expect(data.goals).toHaveLength(6);
    expect(data.goals.every((goal) => goal.progress === 0)).toBe(true);
    expect(data.goals.every((goal) => goal.targetDate.startsWith('2027-'))).toBe(true);
    expect(data.habits.length).toBeGreaterThan(0);
    expect(data.expenses.length).toBeGreaterThan(0);
    expect(Object.keys(data.habitLogs)).toHaveLength(data.habits.length);
    expect(Object.keys(data.weightLogs).length).toBeGreaterThan(0);
  });

  it('accepts a valid backup and supplies default settings', () => {
    const empty = createEmptyData();
    const backup = { ...empty, settings: undefined };
    const result = validatePlannerData(backup);
    expect(result.settings).toEqual({ name: 'Alex', currency: 'INR' });
  });

  it('rejects malformed or incomplete backups', () => {
    expect(() => validatePlannerData(null)).toThrow('planner data');
    expect(() => validatePlannerData({ events: [] })).toThrow('missing');
    expect(() => validatePlannerData('not an object')).toThrow('planner data');
  });

  it('replaces the old sample goals once and retains custom goals', () => {
    const data = createSampleData();
    const legacyGoal = { ...data.goals[0], id: 'goal-emergency-fund', title: 'Old sample goal' };
    const customGoal = { ...data.goals[1], id: 'custom-goal', title: 'My custom goal', progress: 25 };
    const workspace = { ...data, goals: [legacyGoal, customGoal], settings: { ...data.settings, currency: 'USD' } };

    const migrated = migrateStoredWorkspace(workspace);
    expect(migrated.goals).toHaveLength(7);
    expect(migrated.goals.some((goal) => goal.id === 'custom-goal' && goal.progress === 25)).toBe(true);
    expect(migrated.goals.some((goal) => goal.id === 'goal-sde-switch')).toBe(true);
    expect(migrated.goals.some((goal) => goal.id === 'goal-emergency-fund')).toBe(false);
    expect(migrated.settings.currency).toBe('INR');
    expect(migrateStoredWorkspace(migrated)).toBe(migrated);
  });

  it('moves the existing focused goals to 2027 and switches USD to INR', () => {
    const data = createSampleData();
    const workspace = {
      ...data,
      goals: data.goals.map((goal) => ({ ...goal, targetDate: goal.targetDate.replace('2027-', '2026-') })),
      settings: { ...data.settings, currency: 'USD' },
    };
    const migrated = migrateStoredWorkspace(workspace);
    expect(migrated.goals.every((goal) => goal.targetDate.startsWith('2027-'))).toBe(true);
    expect(migrated.settings.currency).toBe('INR');
    expect(migrateStoredWorkspace(migrated)).toBe(migrated);
  });
});
