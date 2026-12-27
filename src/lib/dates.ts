export const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const WEEKDAYS_SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const pad = (value: number) => String(value).padStart(2, '0');

export function toDateKey(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function fromDateKey(key: string): Date {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function makeDateKey(year: number, month: number, day: number): string {
  return `${year}-${pad(month + 1)}-${pad(day)}`;
}

export function addDays(date: Date, amount: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + amount);
  return next;
}

export function startOfWeek(date: Date): Date {
  const day = date.getDay();
  return addDays(date, day === 0 ? -6 : 1 - day);
}

export function getWeekDays(anchor: Date): Date[] {
  const start = startOfWeek(anchor);
  return Array.from({ length: 7 }, (_, index) => addDays(start, index));
}

export function getMonthGrid(year: number, month: number): Array<Date | null> {
  const first = new Date(year, month, 1);
  const leadingDays = (first.getDay() + 6) % 7;
  const days = new Date(year, month + 1, 0).getDate();
  const cells: Array<Date | null> = Array.from({ length: leadingDays }, () => null);

  for (let day = 1; day <= days; day += 1) {
    cells.push(new Date(year, month, day));
  }

  while (cells.length < 42) cells.push(null);
  return cells;
}

export function formatFullDate(key: string): string {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(fromDateKey(key));
}

export function formatShortDate(key: string): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(fromDateKey(key));
}

export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export function getYearProgress(year: number): { percentage: number; elapsed: number; remaining: number; total: number } {
  const total = new Date(year, 1, 29).getMonth() === 1 ? 366 : 365;
  const now = new Date();
  let elapsed = total;

  if (year === now.getFullYear()) {
    const start = new Date(year, 0, 1);
    elapsed = Math.floor((new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime() - start.getTime()) / 86400000) + 1;
  } else if (year < now.getFullYear()) {
    elapsed = total;
  } else {
    elapsed = 0;
  }

  return {
    percentage: Math.round((elapsed / total) * 100),
    elapsed,
    remaining: total - elapsed,
    total,
  };
}

export function isSameMonth(key: string, year: number, month: number): boolean {
  const date = fromDateKey(key);
  return date.getFullYear() === year && date.getMonth() === month;
}

export function clampYear(year: number): number {
  return Math.min(9999, Math.max(1, year));
}
