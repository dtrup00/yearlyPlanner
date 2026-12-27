import { useEffect, useMemo, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Flame, Pencil, Plus, Sparkles, Trash2, Trophy } from 'lucide-react';
import { usePlanner } from '../context/PlannerContext';
import { addDays, getMonthGrid, getWeekDays, MONTHS, toDateKey } from '../lib/dates';
import { getBestStreak, getCurrentStreak, getHabitRate } from '../lib/utils';
import type { Habit, ModalState } from '../types';
import { HabitIconBadge } from '../components/HabitIcon';
import { EmptyState, ProgressBar, SectionHeading } from '../components/UI';

export function Habits({ year, onOpenModal }: { year: number; onOpenModal: (modal: ModalState) => void }) {
  const { data, toggleHabit, removeItem } = usePlanner();
  const getInitialDate = () => new Date().getFullYear() === year ? new Date() : new Date(year, 0, 1);
  const [weekAnchor, setWeekAnchor] = useState(getInitialDate);
  const [month, setMonth] = useState(getInitialDate().getMonth());
  const weekDays = useMemo(() => getWeekDays(weekAnchor), [weekAnchor]);
  const weekKeys = weekDays.map(toDateKey);
  const weekRate = getHabitRate(data.habits, data.habitLogs, weekKeys);
  const monthDays = getMonthGrid(year, month).filter((day): day is Date => day !== null);
  const monthKeys = monthDays.map(toDateKey);
  const monthRate = getHabitRate(data.habits, data.habitLogs, monthKeys);
  const bestActiveStreak = Math.max(0, ...data.habits.map((habit) => getCurrentStreak(data.habitLogs[habit.id] ?? [])));
  const bestOverall = Math.max(0, ...data.habits.map((habit) => getBestStreak(data.habitLogs[habit.id] ?? [])));
  const weekLabel = `${weekDays[0].toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} — ${weekDays[6].toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;

  useEffect(() => {
    const date = new Date().getFullYear() === year ? new Date() : new Date(year, 0, 1);
    setWeekAnchor(date);
    setMonth(date.getMonth());
  }, [year]);

  const removeHabit = (habit: Habit) => {
    if (window.confirm(`Delete “${habit.name}” and all of its check-ins?`)) removeItem('habits', habit.id);
  };

  return (
    <div className="page habits-page">
      <section className="habit-stats-row">
        <div className="mini-stat"><span className="mini-stat-icon mint"><Sparkles size={19} /></span><div><span>Active habits</span><strong>{data.habits.length}</strong><small>Small promises to yourself</small></div></div>
        <div className="mini-stat"><span className="mini-stat-icon blue"><Check size={20} /></span><div><span>This week</span><strong>{weekRate}%</strong><small>Overall completion</small></div></div>
        <div className="mini-stat"><span className="mini-stat-icon amber"><Flame size={20} /></span><div><span>Best active streak</span><strong>{bestActiveStreak} <small>days</small></strong><small>Keep the momentum going</small></div></div>
        <div className="mini-stat"><span className="mini-stat-icon purple"><Trophy size={19} /></span><div><span>Personal best</span><strong>{bestOverall} <small>days</small></strong><small>Your longest streak yet</small></div></div>
      </section>

      <section className="panel habit-week-panel">
        <SectionHeading
          title="Your weekly rhythm"
          subtitle="A check-in is a vote for the person you want to become."
          action={<button className="button primary small" onClick={() => onOpenModal({ type: 'habit' })}><Plus size={16} />New habit</button>}
        />
        <div className="week-toolbar">
          <div className="period-nav"><button onClick={() => setWeekAnchor(addDays(weekAnchor, -7))} aria-label="Previous week"><ChevronLeft size={17} /></button><strong>{weekLabel}</strong><button onClick={() => setWeekAnchor(addDays(weekAnchor, 7))} aria-label="Next week"><ChevronRight size={17} /></button></div>
          <button className="text-button" onClick={() => setWeekAnchor(new Date())}>This week</button>
        </div>

        {data.habits.length === 0 ? (
          <EmptyState title="Start with one small habit" description="Choose something simple enough to repeat, even on a busy day." action={<button className="button primary" onClick={() => onOpenModal({ type: 'habit' })}><Plus size={16} />Create a habit</button>} />
        ) : (
          <div className="habit-table-wrap">
            <div className="habit-table" style={{ '--habit-count': data.habits.length } as React.CSSProperties}>
              <div className="habit-table-header habit-name-cell">HABIT</div>
              {weekDays.map((day) => {
                const isToday = toDateKey(day) === toDateKey(new Date());
                return <div className={`habit-day-header ${isToday ? 'today' : ''}`} key={day.toISOString()}><span>{day.toLocaleDateString('en-US', { weekday: 'short' })}</span><strong>{day.getDate()}</strong></div>;
              })}
              <div className="habit-table-header habit-streak-header">STREAK</div>
              {data.habits.map((habit) => {
                const streak = getCurrentStreak(data.habitLogs[habit.id] ?? []);
                return (
                  <div className="habit-table-row" key={habit.id}>
                    <div className="habit-name-cell">
                      <HabitIconBadge habit={habit} />
                      <div><strong>{habit.name}</strong><span>{habit.category}</span></div>
                      <div className="card-actions"><button onClick={() => onOpenModal({ type: 'habit', item: habit })} aria-label={`Edit ${habit.name}`}><Pencil size={14} /></button><button className="danger-hover" onClick={() => removeHabit(habit)} aria-label={`Delete ${habit.name}`}><Trash2 size={14} /></button></div>
                    </div>
                    {weekDays.map((day) => {
                      const key = toDateKey(day);
                      const done = data.habitLogs[habit.id]?.includes(key);
                      return <div className="habit-check-cell" key={key}><button type="button" className={done ? 'checked' : ''} style={done ? { backgroundColor: habit.color, borderColor: habit.color } : undefined} onClick={() => toggleHabit(habit.id, key)} aria-label={`${done ? 'Uncheck' : 'Check'} ${habit.name} for ${key}`}>{done && <Check size={16} strokeWidth={3} />}</button></div>;
                    })}
                    <div className="habit-streak-cell"><Flame size={14} /><strong>{streak}</strong><span>days</span></div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {data.habits.length > 0 && (
        <section className="habit-bottom-grid">
          <article className="panel consistency-panel">
            <SectionHeading title="Monthly consistency" subtitle={`${monthRate}% of all possible check-ins completed`} action={<div className="period-nav compact"><button onClick={() => setMonth((month + 11) % 12)} aria-label="Previous month"><ChevronLeft size={15} /></button><strong>{MONTHS[month]}</strong><button onClick={() => setMonth((month + 1) % 12)} aria-label="Next month"><ChevronRight size={15} /></button></div>} />
            <div className="monthly-habit-list">
              {data.habits.map((habit) => {
                const completed = monthKeys.filter((key) => data.habitLogs[habit.id]?.includes(key)).length;
                const percentage = Math.round((completed / monthDays.length) * 100);
                return (
                  <div className="monthly-habit-row" key={habit.id}>
                    <div><HabitIconBadge habit={habit} size="small" /><strong>{habit.name}</strong><span>{completed}/{monthDays.length}</span></div>
                    <div className="habit-heatmap" aria-label={`${percentage}% completion in ${MONTHS[month]}`}>
                      {monthDays.map((day) => {
                        const key = toDateKey(day);
                        const done = data.habitLogs[habit.id]?.includes(key);
                        return <i key={key} className={done ? 'filled' : ''} style={done ? { backgroundColor: habit.color } : undefined} title={`${day.getDate()}: ${done ? 'Complete' : 'Not complete'}`} />;
                      })}
                    </div>
                    <strong>{percentage}%</strong>
                  </div>
                );
              })}
            </div>
          </article>
          <article className="panel streak-panel">
            <SectionHeading title="Streak leaders" subtitle="Momentum at a glance" />
            {[...data.habits].sort((a, b) => getCurrentStreak(data.habitLogs[b.id] ?? []) - getCurrentStreak(data.habitLogs[a.id] ?? [])).slice(0, 5).map((habit, index) => {
              const streak = getCurrentStreak(data.habitLogs[habit.id] ?? []);
              const best = getBestStreak(data.habitLogs[habit.id] ?? []);
              return <div className="streak-row" key={habit.id}><span className="streak-rank">{index + 1}</span><HabitIconBadge habit={habit} size="small" /><div><strong>{habit.name}</strong><ProgressBar value={best ? (streak / best) * 100 : 0} color={habit.color} /></div><span><Flame size={13} />{streak}d</span></div>;
            })}
          </article>
        </section>
      )}
    </div>
  );
}
