import { useMemo, useState } from 'react';
import {
  ArrowRight,
  CalendarPlus,
  Check,
  ChevronRight,
  CircleDollarSign,
  Clock3,
  MapPin,
  Pencil,
  Plus,
  Scale,
  Trash2,
  Utensils,
  X,
} from 'lucide-react';
import { usePlanner } from '../context/PlannerContext';
import { formatFullDate, getMonthGrid, makeDateKey, MONTHS, toDateKey, WEEKDAYS_SHORT } from '../lib/dates';
import { formatCurrency, sumExpenses } from '../lib/utils';
import type { CalendarEvent, ModalState } from '../types';
import { HabitIconBadge } from '../components/HabitIcon';
import { EmptyState } from '../components/UI';

export function Calendar({ year, onOpenModal }: { year: number; onOpenModal: (modal: ModalState) => void }) {
  const { data, toggleHabit, removeItem } = usePlanner();
  const todayKey = toDateKey(new Date());
  const defaultDate = Number(todayKey.slice(0, 4)) === year ? todayKey : makeDateKey(year, 0, 1);
  const [selectedDate, setSelectedDate] = useState(defaultDate);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const yearEvents = data.events.filter((event) => Number(event.date.slice(0, 4)) === year);
  const selectedEvents = data.events.filter((event) => event.date === selectedDate).sort((a, b) => a.time.localeCompare(b.time));
  const selectedMeals = data.meals.filter((meal) => meal.date === selectedDate);
  const selectedExpenses = data.expenses.filter((expense) => expense.date === selectedDate);
  const selected = new Date(Number(selectedDate.slice(0, 4)), Number(selectedDate.slice(5, 7)) - 1, Number(selectedDate.slice(8)));

  const eventDates = useMemo(() => new Set(yearEvents.map((event) => event.date)), [yearEvents]);

  const selectDate = (date: string) => {
    setSelectedDate(date);
    setDetailsOpen(true);
  };

  const removeEvent = (event: CalendarEvent) => {
    if (window.confirm(`Delete “${event.title}”?`)) removeItem('events', event.id);
  };

  return (
    <div className="page calendar-page">
      <section className="calendar-toolbar panel">
        <div className="calendar-count"><span><CalendarPlus size={19} /></span><div><strong>{yearEvents.length} moments planned</strong><small>Select any day to see its full story</small></div></div>
        <div className="calendar-legend">
          {['personal', 'work', 'health', 'family', 'travel'].map((category) => <span key={category}><i className={category} />{category}</span>)}
        </div>
        <button className="button primary small" type="button" onClick={() => onOpenModal({ type: 'event', date: selectedDate })}><Plus size={16} />Add event</button>
      </section>

      {yearEvents.length === 0 && (
        <div className="calendar-tip"><span>Your {year} canvas is wide open.</span> Add birthdays, trips, milestones, and anything you want to remember.</div>
      )}

      <section className="months-grid">
        {MONTHS.map((month, monthIndex) => {
          const monthEventCount = yearEvents.filter((event) => Number(event.date.slice(5, 7)) === monthIndex + 1).length;
          return (
            <article className="month-card" key={month}>
              <div className="month-card-heading">
                <div><span>{String(monthIndex + 1).padStart(2, '0')}</span><h2>{month}</h2></div>
                <small>{monthEventCount ? `${monthEventCount} ${monthEventCount === 1 ? 'event' : 'events'}` : 'Open month'}</small>
              </div>
              <div className="mini-weekdays">{WEEKDAYS_SHORT.map((day) => <span key={day}>{day.charAt(0)}</span>)}</div>
              <div className="mini-calendar-days">
                {getMonthGrid(year, monthIndex).map((date, index) => {
                  if (!date) return <span className="empty-day" key={`empty-${index}`} />;
                  const key = toDateKey(date);
                  const hasEvent = eventDates.has(key);
                  const dayEvents = yearEvents.filter((event) => event.date === key);
                  return (
                    <button
                      type="button"
                      key={key}
                      className={`${key === todayKey ? 'today' : ''} ${key === selectedDate && detailsOpen ? 'selected' : ''} ${hasEvent ? 'has-event' : ''}`}
                      onClick={() => selectDate(key)}
                      aria-label={`${month} ${date.getDate()}, ${year}${hasEvent ? `, ${dayEvents.length} events` : ''}`}
                    >
                      <span>{date.getDate()}</span>
                      {hasEvent && <i className={dayEvents[0].category} />}
                    </button>
                  );
                })}
              </div>
            </article>
          );
        })}
      </section>

      <section className="year-agenda panel">
        <div className="agenda-heading"><div><span>THE YEAR AHEAD</span><h2>Important dates</h2></div><button className="text-button" onClick={() => onOpenModal({ type: 'event', date: selectedDate })}>Plan a moment <Plus size={14} /></button></div>
        {yearEvents.length === 0 ? (
          <EmptyState title="No events yet" description="Add your first important date to begin shaping this year." />
        ) : (
          <div className="agenda-list">
            {[...yearEvents].sort((a, b) => a.date.localeCompare(b.date)).slice(0, 6).map((event) => (
              <button type="button" className="agenda-item" key={event.id} onClick={() => selectDate(event.date)}>
                <span className={`agenda-dot ${event.category}`} />
                <span><strong>{event.title}</strong><small>{MONTHS[Number(event.date.slice(5, 7)) - 1]} {Number(event.date.slice(8))} · {event.time || 'All day'}</small></span>
                <span className={`category-pill ${event.category}`}>{event.category}</span>
                <ChevronRight size={15} />
              </button>
            ))}
          </div>
        )}
      </section>

      {detailsOpen && (
        <div className="drawer-layer" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setDetailsOpen(false); }}>
          <aside className="date-drawer" aria-label={`Details for ${formatFullDate(selectedDate)}`}>
            <div className="drawer-header">
              <div><span>DAY IN FOCUS</span><h2>{selected.toLocaleDateString('en-US', { weekday: 'long' })}</h2><p>{selected.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p></div>
              <button className="close-button" type="button" onClick={() => setDetailsOpen(false)} aria-label="Close day details"><X size={19} /></button>
            </div>
            <div className="drawer-body">
              <section className="drawer-section">
                <div className="drawer-section-title"><h3>Events</h3><button type="button" onClick={() => onOpenModal({ type: 'event', date: selectedDate })}><Plus size={14} />Add</button></div>
                {selectedEvents.length === 0 ? <p className="drawer-empty">No events. Enjoy the open space or plan something meaningful.</p> : selectedEvents.map((event) => (
                  <article className="drawer-event" key={event.id}>
                    <span className={`event-line ${event.category}`} />
                    <div><strong>{event.title}</strong><small><Clock3 size={12} />{event.time || 'All day'}<span>•</span>{event.category}</small>{event.notes && <p>{event.notes}</p>}</div>
                    <div className="card-actions"><button onClick={() => onOpenModal({ type: 'event', item: event })} aria-label="Edit event"><Pencil size={14} /></button><button className="danger-hover" onClick={() => removeEvent(event)} aria-label="Delete event"><Trash2 size={14} /></button></div>
                  </article>
                ))}
              </section>

              <section className="drawer-section">
                <div className="drawer-section-title"><h3>Daily habits</h3><span>{data.habits.filter((habit) => data.habitLogs[habit.id]?.includes(selectedDate)).length}/{data.habits.length}</span></div>
                <div className="drawer-habits">
                  {data.habits.length === 0 && <p className="drawer-empty">Create habits to check them off here.</p>}
                  {data.habits.map((habit) => {
                    const done = data.habitLogs[habit.id]?.includes(selectedDate);
                    return <button type="button" key={habit.id} className={done ? 'done' : ''} onClick={() => toggleHabit(habit.id, selectedDate)}><HabitIconBadge habit={habit} size="small" /><span>{habit.name}</span><i className="check-control">{done && <Check size={12} />}</i></button>;
                  })}
                </div>
              </section>

              <section className="drawer-section drawer-day-summary">
                <h3>The rest of your day</h3>
                <div><span><Utensils size={16} />Meals logged</span><strong>{selectedMeals.length}</strong></div>
                <div><span><CircleDollarSign size={16} />Expenses</span><strong>{formatCurrency(sumExpenses(selectedExpenses), data.settings.currency)}</strong></div>
                <div><span><MapPin size={16} />Water</span><strong>{data.waterLogs[selectedDate] ?? 0} glasses</strong></div>
                <div><span><Scale size={16} />Weight</span><strong>{data.weightLogs[selectedDate] === undefined ? '—' : `${data.weightLogs[selectedDate].toFixed(1)} kg`}</strong></div>
              </section>
            </div>
            <button className="button secondary drawer-full-button" type="button" onClick={() => onOpenModal({ type: 'quick-add', date: selectedDate })}>Add something to this day <ArrowRight size={15} /></button>
          </aside>
        </div>
      )}
    </div>
  );
}
