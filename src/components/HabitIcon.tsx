import { Activity, BookOpen, Brain, Check, GlassWater, Moon, Utensils, type LucideIcon } from 'lucide-react';
import type { Habit, HabitIcon as HabitIconType } from '../types';

const icons: Record<HabitIconType, LucideIcon> = {
  activity: Activity,
  book: BookOpen,
  water: GlassWater,
  food: Utensils,
  sleep: Moon,
  mind: Brain,
  custom: Check,
};

export function HabitIconBadge({ habit, size = 'medium' }: { habit: Habit; size?: 'small' | 'medium' | 'large' }) {
  const Icon = icons[habit.icon] ?? Check;
  const pixels = size === 'small' ? 15 : size === 'large' ? 23 : 18;
  return (
    <span
      className={`habit-icon ${size}`}
      style={{ color: habit.color, backgroundColor: `${habit.color}16`, borderColor: `${habit.color}28` }}
    >
      <Icon size={pixels} strokeWidth={1.8} />
    </span>
  );
}
