import {
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  CircleDollarSign,
  Clock3,
  Flame,
  Plus,
  Target,
  TrendingUp,
  WalletCards,
} from 'lucide-react';
import { usePlanner } from '../context/PlannerContext';
import { getGreeting, getYearProgress, makeDateKey, MONTHS_SHORT, toDateKey } from '../lib/dates';
import {
  formatCurrency,
  getCurrentStreak,
  getGoalStats,
  getInvestmentStats,
  getMonthlyExpenses,
  getMonthlySpending,
  sumExpenses,
} from '../lib/utils';
import type { ModalState, Page } from '../types';
import { HabitIconBadge } from '../components/HabitIcon';
import { SpendingChart } from '../components/Charts';
import { EmptyState, ProgressBar, SectionHeading, StatCard } from '../components/UI';

interface DashboardProps {
  year: number;
  onNavigate: (page: Page) => void;
  onOpenModal: (modal: ModalState) => void;
}

export function Dashboard({ year, onNavigate, onOpenModal }: DashboardProps) {
  const { data, toggleHabit } = usePlanner();
  const today = new Date();
  const isCurrentYear = today.getFullYear() === year;
  const todayKey = isCurrentYear ? toDateKey(today) : makeDateKey(year, 0, 1);
  const focusMonth = isCurrentYear ? today.getMonth() : 0;
  const yearProgress = getYearProgress(year);
  const goals = getGoalStats(data.goals, year);
  const monthExpenses = getMonthlyExpenses(data.expenses, year, focusMonth);
  const spending = getMonthlySpending(data.expenses, year);
  const investments = getInvestmentStats(data.investments);
  const completedHabits = data.habits.filter((habit) => data.habitLogs[habit.id]?.includes(todayKey)).length;
  const bestStreak = Math.max(0, ...data.habits.map((habit) => getCurrentStreak(data.habitLogs[habit.id] ?? [])));
  const events = data.events
    .filter((event) => Number(event.date.slice(0, 4)) === year && (!isCurrentYear || event.date >= todayKey))
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 4);
  const ringLength = 2 * Math.PI * 52;

  return (
    <div className="page dashboard-page">
      <section className="welcome-card">
        <div className="welcome-glow glow-one" /><div className="welcome-glow glow-two" />
        <div className="welcome-content">
          <span className="welcome-greeting">{getGreeting()}, {data.settings.name}</span>
          <h2>A little progress.<br /><em>A remarkable year.</em></h2>
          <p>Keep your plans, habits, and ambitions moving in the same direction.</p>
          <button className="button welcome-button" type="button" onClick={() => onNavigate('calendar')}>
            Explore {year} <ArrowRight size={16} />
          </button>
        </div>
        <div className="year-ring-wrap">
          <div className="year-ring">
            <svg viewBox="0 0 124 124" aria-hidden="true">
              <circle className="ring-base" cx="62" cy="62" r="52" />
              <circle
                className="ring-progress"
                cx="62"
                cy="62"
                r="52"
                strokeDasharray={ringLength}
                strokeDashoffset={ringLength * (1 - yearProgress.percentage / 100)}
              />
            </svg>
            <div><strong>{yearProgress.percentage}<span>%</span></strong><small>OF THE YEAR</small></div>
          </div>
          <p><span>{yearProgress.remaining} days</span> still full of possibility</p>
        </div>
      </section>

      <section className="stats-grid">
        <StatCard label="Annual goals" value={`${goals.active} in motion`} detail={`${goals.completed} completed this year`} icon={Target} tone="mint" />
        <StatCard label="Today's habits" value={`${completedHabits} / ${data.habits.length}`} detail={bestStreak ? `${bestStreak}-day best active streak` : 'Start a new streak today'} icon={CheckCircle2} tone="blue" />
        <StatCard label={`${MONTHS_SHORT[focusMonth]} spending`} value={formatCurrency(sumExpenses(monthExpenses), data.settings.currency, true)} detail={`${monthExpenses.length} recorded expenses`} icon={WalletCards} tone="amber" />
        <StatCard label="Investment value" value={formatCurrency(investments.currentValue, data.settings.currency, true)} detail={`${investments.returnRate >= 0 ? '+' : ''}${investments.returnRate.toFixed(1)}% overall return`} icon={TrendingUp} tone="purple" />
      </section>

      <section className="dashboard-two-column">
        <article className="panel goals-preview">
          <SectionHeading
            title="Goals in focus"
            subtitle={`${goals.average}% average progress across your year`}
            action={<button className="text-button" type="button" onClick={() => onNavigate('goals')}>View all <ArrowRight size={14} /></button>}
          />
          {goals.annual.length === 0 ? (
            <EmptyState title="Give your year a direction" description="Add an annual goal and track your progress here." icon={Target} action={<button className="button secondary small" onClick={() => onOpenModal({ type: 'goal' })}><Plus size={15} />Add a goal</button>} />
          ) : (
            <div className="goal-preview-list">
              {goals.annual.slice(0, 6).map((goal) => (
                <button className="goal-preview-row" type="button" key={goal.id} onClick={() => onNavigate('goals')}>
                  <span className="goal-preview-marker" style={{ backgroundColor: goal.color }}><Target size={16} /></span>
                  <span className="goal-preview-main">
                    <span><strong>{goal.title}</strong><small>{goal.category}</small></span>
                    <ProgressBar value={goal.progress} color={goal.color} />
                  </span>
                  <strong className="goal-percent">{goal.progress}%</strong>
                </button>
              ))}
            </div>
          )}
        </article>

        <article className="panel today-habits">
          <SectionHeading
            title={isCurrentYear ? "Today's rhythm" : `${MONTHS_SHORT[0]} 1 rhythm`}
            subtitle="Check off the small things"
            action={<span className="subtle-icon"><Flame size={17} />{bestStreak}</span>}
          />
          {data.habits.length === 0 ? (
            <EmptyState title="Build a daily rhythm" description="Create a habit to begin your first streak." action={<button className="button secondary small" onClick={() => onOpenModal({ type: 'habit' })}><Plus size={15} />Add a habit</button>} />
          ) : (
            <div className="today-habit-list">
              {data.habits.slice(0, 5).map((habit) => {
                const done = data.habitLogs[habit.id]?.includes(todayKey);
                return (
                  <button className={`today-habit-row ${done ? 'done' : ''}`} type="button" key={habit.id} onClick={() => toggleHabit(habit.id, todayKey)}>
                    <HabitIconBadge habit={habit} size="small" />
                    <span>{habit.name}</span>
                    <span className="check-control" style={done ? { backgroundColor: habit.color, borderColor: habit.color } : undefined}>{done && <Check size={13} strokeWidth={3} />}</span>
                  </button>
                );
              })}
            </div>
          )}
        </article>
      </section>

      <section className="dashboard-two-column lower-grid">
        <article className="panel spending-preview">
          <SectionHeading
            title="Spending through the year"
            subtitle={`${formatCurrency(sumExpenses(data.expenses.filter((expense) => Number(expense.date.slice(0, 4)) === year)), data.settings.currency)} total recorded`}
            action={<button className="icon-text-button" type="button" onClick={() => onNavigate('finance')}><CircleDollarSign size={16} />Details</button>}
          />
          <SpendingChart values={spending} currency={data.settings.currency} compact />
        </article>

        <article className="panel upcoming-preview">
          <SectionHeading title="On the horizon" subtitle="Your next important dates" action={<CalendarDays size={18} className="muted-icon" />} />
          {events.length === 0 ? (
            <EmptyState title="Nothing scheduled" description="Your upcoming events will appear here." icon={CalendarDays} action={<button className="text-button" onClick={() => onOpenModal({ type: 'event' })}>Add an event <Plus size={14} /></button>} />
          ) : (
            <div className="upcoming-list">
              {events.map((event) => (
                <button className="upcoming-row" type="button" key={event.id} onClick={() => onOpenModal({ type: 'event', item: event })}>
                  <span className={`event-date-block ${event.category}`}><strong>{Number(event.date.slice(8))}</strong><small>{MONTHS_SHORT[Number(event.date.slice(5, 7)) - 1]}</small></span>
                  <span><strong>{event.title}</strong><small><Clock3 size={12} />{event.time || 'All day'} · {event.category}</small></span>
                  <ArrowRight size={15} />
                </button>
              ))}
            </div>
          )}
        </article>
      </section>
    </div>
  );
}
