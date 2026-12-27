export type Page = 'dashboard' | 'calendar' | 'goals' | 'habits' | 'finance' | 'food';

export type ModalType =
  | 'quick-add'
  | 'event'
  | 'goal'
  | 'habit'
  | 'expense'
  | 'investment'
  | 'meal'
  | 'settings';

export interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  category: 'personal' | 'work' | 'health' | 'family' | 'travel';
  notes: string;
}

export interface Goal {
  id: string;
  title: string;
  category: 'personal' | 'health' | 'career' | 'finance' | 'learning';
  targetDate: string;
  progress: number;
  notes: string;
  color: string;
}

export type HabitIcon = 'activity' | 'book' | 'water' | 'food' | 'sleep' | 'mind' | 'custom';

export interface Habit {
  id: string;
  name: string;
  category: 'health' | 'learning' | 'food' | 'mindfulness' | 'productivity';
  color: string;
  icon: HabitIcon;
}

export interface Expense {
  id: string;
  title: string;
  date: string;
  category: 'housing' | 'food' | 'transport' | 'health' | 'entertainment' | 'shopping' | 'other';
  amount: number;
  notes: string;
}

export interface Investment {
  id: string;
  name: string;
  type: 'index fund' | 'stocks' | 'retirement' | 'bonds' | 'crypto' | 'other';
  invested: number;
  currentValue: number;
  date: string;
  notes: string;
}

export interface Meal {
  id: string;
  name: string;
  date: string;
  type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  calories?: number;
  healthy: boolean;
  notes: string;
}

export interface PlannerSettings {
  name: string;
  currency: string;
}

export interface PlannerData {
  events: CalendarEvent[];
  goals: Goal[];
  habits: Habit[];
  habitLogs: Record<string, string[]>;
  expenses: Expense[];
  investments: Investment[];
  meals: Meal[];
  waterLogs: Record<string, number>;
  weightLogs: Record<string, number>;
  settings: PlannerSettings;
}

export type CollectionKey = 'events' | 'goals' | 'habits' | 'expenses' | 'investments' | 'meals';
export type PlannerItem = CalendarEvent | Goal | Habit | Expense | Investment | Meal;

export interface ModalState {
  type: ModalType;
  item?: PlannerItem;
  date?: string;
}
