import type { Expense, Goal, Habit, Meal, PlannerData } from '../types';
import { addDays, makeDateKey, toDateKey } from '../lib/dates';

export function createEmptyData(): PlannerData {
  return {
    events: [],
    goals: [],
    habits: [],
    habitLogs: {},
    expenses: [],
    investments: [],
    meals: [],
    waterLogs: {},
    weightLogs: {},
    settings: { name: 'Alex', currency: 'INR' },
  };
}

export function createSampleData(): PlannerData {
  const today = new Date();
  const year = today.getFullYear();
  const date = (month: number, day: number) => makeDateKey(year, month, day);
  const recent = (offset: number) => toDateKey(addDays(today, offset));

  const goals: Goal[] = [
    {
      id: 'goal-fitness',
      title: 'Focus on my fitness',
      category: 'health',
      targetDate: makeDateKey(2027,11, 31),
      progress: 0,
      notes: 'Build a sustainable routine with strength, cardio, mobility, and recovery.',
      color: '#79c9a5',
    },
    {
      id: 'goal-trips',
      title: 'Go on more trips',
      category: 'personal',
      targetDate: makeDateKey(2027,10, 30),
      progress: 0,
      notes: 'Explore new places, recharge, and collect experiences instead of things.',
      color: '#72b7e8',
    },
    {
      id: 'goal-solo-experience',
      title: 'Do something on my own',
      category: 'personal',
      targetDate: makeDateKey(2027,7, 31),
      progress: 0,
      notes: 'Choose a solo trip, workshop, or experience that helps me grow in my own company.',
      color: '#b69cf6',
    },
    {
      id: 'goal-passion-investment',
      title: 'Invest in something I love',
      category: 'finance',
      targetDate: makeDateKey(2027,9, 31),
      progress: 0,
      notes: 'Commit time, energy, or money to something that genuinely matters to me.',
      color: '#e6b86a',
    },
    {
      id: 'goal-parents-trip',
      title: 'Take my parents somewhere new',
      category: 'personal',
      targetDate: makeDateKey(2027,8, 30),
      progress: 0,
      notes: 'Plan a special trip, take care of the details, and make a lasting memory together.',
      color: '#e78b91',
    },
    {
      id: 'goal-sde-switch',
      title: 'Prepare for my next SDE backend role',
      category: 'career',
      targetDate: makeDateKey(2027,11, 31),
      progress: 0,
      notes: 'Prepare for a switch to a backend or related role through DSA, system design, projects, and interview practice.',
      color: '#82aaff',
    },
  ];

  const habits: Habit[] = [
    { id: 'habit-walk', name: 'Morning walk', category: 'health', color: '#79c9a5', icon: 'activity' },
    { id: 'habit-read', name: 'Read for 20 minutes', category: 'learning', color: '#b69cf6', icon: 'book' },
    { id: 'habit-water', name: 'Drink 8 glasses of water', category: 'food', color: '#72b7e8', icon: 'water' },
    { id: 'habit-home-meal', name: 'Cook a meal at home', category: 'food', color: '#e6b86a', icon: 'food' },
    { id: 'habit-plan', name: 'Plan tomorrow', category: 'productivity', color: '#82aaff', icon: 'mind' },
  ];

  const habitLogs = Object.fromEntries(
    habits.map((habit, habitIndex) => [
      habit.id,
      Array.from({ length: 60 }, (_, index) => addDays(today, index - 59))
        .filter((day) => {
          const value = day.getDate() + day.getDay() + habitIndex * 2;
          return value % (habitIndex === 0 ? 7 : 5 + (habitIndex % 2)) !== 0;
        })
        .map(toDateKey),
    ]),
  );

  const expenses: Expense[] = [];
  for (let month = 0; month <= today.getMonth(); month += 1) {
    expenses.push(
      {
        id: `expense-rent-${month}`,
        title: 'Rent and utilities',
        date: date(month, 1),
        category: 'housing',
        amount: 45000,
        notes: '',
      },
      {
        id: `expense-groceries-${month}`,
        title: 'Monthly groceries',
        date: date(month, 12),
        category: 'food',
        amount: 12500 + ((month * 137) % 2500),
        notes: '',
      },
      {
        id: `expense-transit-${month}`,
        title: 'Transport pass',
        date: date(month, 4),
        category: 'transport',
        amount: 2500,
        notes: '',
      },
    );
    if (month % 2 === 0) {
      expenses.push({
        id: `expense-leisure-${month}`,
        title: 'Weekend and leisure',
        date: date(month, 20),
        category: 'entertainment',
        amount: 4500 + month * 250,
        notes: '',
      });
    }
  }

  const meals: Meal[] = Array.from({ length: 7 }, (_, index) => {
    const offset = index - 6;
    const day = index;
    return [
      {
        id: `meal-breakfast-${day}`,
        name: day % 2 ? 'Greek yogurt with berries' : 'Oatmeal and banana',
        date: recent(offset),
        type: 'breakfast' as const,
        calories: 340,
        healthy: true,
        notes: '',
      },
      {
        id: `meal-lunch-${day}`,
        name: day % 3 ? 'Chicken grain bowl' : 'Lentil soup and sourdough',
        date: recent(offset),
        type: 'lunch' as const,
        calories: 560,
        healthy: day % 3 !== 2,
        notes: '',
      },
      {
        id: `meal-dinner-${day}`,
        name: day % 2 ? 'Salmon, rice, and greens' : 'Vegetable pasta',
        date: recent(offset),
        type: 'dinner' as const,
        calories: 640,
        healthy: day % 2 === 0,
        notes: '',
      },
    ];
  }).flat();

  const waterLogs = Object.fromEntries(
    Array.from({ length: 10 }, (_, index) => [recent(index - 9), 5 + ((index * 3) % 5)]),
  );

  return {
    ...createEmptyData(),
    events: [
      { id: 'event-health', title: 'Annual health check', date: date(2, 18), time: '09:30', category: 'health', notes: 'Bring previous reports.' },
      { id: 'event-trip', title: 'Coastal weekend', date: date(5, 12), time: '10:00', category: 'travel', notes: 'Three days offline.' },
      { id: 'event-family', title: 'Family dinner', date: date(7, 8), time: '18:30', category: 'family', notes: '' },
      { id: 'event-review', title: 'Quarterly review', date: date(8, 30), time: '16:00', category: 'work', notes: 'Review annual goals and next quarter.' },
      { id: 'event-reflect', title: 'Year-end reflection', date: date(11, 31), time: '20:00', category: 'personal', notes: 'Celebrate the wins and capture the lessons.' },
    ],
    goals,
    habits,
    habitLogs,
    expenses,
    investments: [
      { id: 'investment-index', name: 'Global index fund', type: 'index fund', invested: 600000, currentValue: 674000, date: date(0, 15), notes: 'Long-term core holding.' },
      { id: 'investment-retirement', name: 'Retirement account', type: 'retirement', invested: 400000, currentValue: 447500, date: date(0, 31), notes: '' },
      { id: 'investment-bonds', name: 'Government bonds', type: 'bonds', invested: 250000, currentValue: 261250, date: date(2, 10), notes: '' },
      { id: 'investment-stocks', name: 'Individual stocks', type: 'stocks', invested: 125000, currentValue: 116000, date: date(4, 22), notes: 'Small, exploratory allocation.' },
    ],
    meals,
    waterLogs,
    weightLogs: Object.fromEntries(
      Array.from({ length: 8 }, (_, index) => [recent(index - 14), Math.round((72.8 - index * 0.2) * 10) / 10]),
    ),
    settings: { name: 'Alex', currency: 'INR' },
  };
}

const LEGACY_SAMPLE_GOAL_IDS = ['goal-emergency-fund', 'goal-run-10k', 'goal-read-books', 'goal-portfolio'];
const FOCUSED_GOAL_IDS = ['goal-fitness', 'goal-trips', 'goal-solo-experience', 'goal-passion-investment', 'goal-parents-trip', 'goal-sde-switch'];

export function migrateStoredWorkspace(data: PlannerData): PlannerData {
  const hasLegacyGoals = data.goals.some((goal) => LEGACY_SAMPLE_GOAL_IDS.includes(goal.id));
  const has2026FocusedGoals = data.goals.some((goal) => FOCUSED_GOAL_IDS.includes(goal.id) && goal.targetDate.startsWith('2026-'));
  if (!hasLegacyGoals && !has2026FocusedGoals) return data;

  const focusedGoals = createSampleData().goals;
  const retainedGoals = data.goals.filter((goal) =>
    !LEGACY_SAMPLE_GOAL_IDS.includes(goal.id) && !focusedGoals.some((focused) => focused.id === goal.id),
  );
  return {
    ...data,
    goals: [...retainedGoals, ...focusedGoals],
    settings: {
      ...data.settings,
      currency: data.settings.currency === 'USD' ? 'INR' : data.settings.currency,
    },
  };
}

export function validatePlannerData(value: unknown): PlannerData {
  if (!value || typeof value !== 'object') throw new Error('This file does not contain planner data.');
  const candidate = value as Partial<PlannerData>;
  const collections: Array<keyof PlannerData> = ['events', 'goals', 'habits', 'expenses', 'investments', 'meals'];
  if (collections.some((key) => !Array.isArray(candidate[key]))) {
    throw new Error('The backup is missing one or more planner sections.');
  }

  return {
    ...createEmptyData(),
    ...candidate,
    habitLogs: candidate.habitLogs && typeof candidate.habitLogs === 'object' ? candidate.habitLogs : {},
    waterLogs: candidate.waterLogs && typeof candidate.waterLogs === 'object' ? candidate.waterLogs : {},
    weightLogs: candidate.weightLogs && typeof candidate.weightLogs === 'object' ? candidate.weightLogs : {},
    settings: { ...createEmptyData().settings, ...candidate.settings },
  } as PlannerData;
}
