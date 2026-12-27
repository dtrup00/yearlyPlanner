import { useEffect, useState, type FormEvent } from 'react';
import {
  Apple,
  Check,
  ChevronLeft,
  ChevronRight,
  Coffee,
  Droplets,
  GlassWater,
  Leaf,
  Minus,
  Moon,
  Pencil,
  Plus,
  Sandwich,
  Scale,
  Sparkles,
  Trash2,
  Utensils,
} from 'lucide-react';
import { usePlanner } from '../context/PlannerContext';
import { addDays, formatFullDate, getWeekDays, makeDateKey, toDateKey } from '../lib/dates';
import { capitalize } from '../lib/utils';
import type { Meal, ModalState } from '../types';
import { HabitIconBadge } from '../components/HabitIcon';
import { EmptyState, ProgressBar, SectionHeading } from '../components/UI';

const mealIcons = { breakfast: Coffee, lunch: Sandwich, dinner: Moon, snack: Apple };
const mealOrder: Array<Meal['type']> = ['breakfast', 'lunch', 'dinner', 'snack'];

export function Food({ year, onOpenModal }: { year: number; onOpenModal: (modal: ModalState) => void }) {
  const { data, removeItem, setWater, setWeight, toggleHabit } = usePlanner();
  const initialDate = new Date().getFullYear() === year ? toDateKey(new Date()) : makeDateKey(year, 0, 1);
  const [selectedDate, setSelectedDate] = useState(initialDate);
  const selectedMeals = data.meals.filter((meal) => meal.date === selectedDate);
  const foodHabits = data.habits.filter((habit) => habit.category === 'food');
  const weekDays = getWeekDays(new Date(Number(selectedDate.slice(0, 4)), Number(selectedDate.slice(5, 7)) - 1, Number(selectedDate.slice(8))));
  const water = data.waterLogs[selectedDate] ?? 0;
  const calories = selectedMeals.reduce((total, meal) => total + (meal.calories ?? 0), 0);
  const healthyCount = selectedMeals.filter((meal) => meal.healthy).length;
  const healthyRate = selectedMeals.length ? Math.round((healthyCount / selectedMeals.length) * 100) : 0;
  const foodCheckins = foodHabits.filter((habit) => data.habitLogs[habit.id]?.includes(selectedDate)).length;
  const selectedWeight = data.weightLogs[selectedDate];
  const [weightInput, setWeightInput] = useState(selectedWeight?.toString() ?? '');
  const weightEntries = Object.entries(data.weightLogs)
    .filter(([date]) => date <= selectedDate)
    .sort(([dateA], [dateB]) => dateA.localeCompare(dateB));
  const latestWeight = weightEntries.at(-1);
  const previousWeight = weightEntries.at(-2);
  const weightChange = latestWeight && previousWeight ? latestWeight[1] - previousWeight[1] : 0;
  const recentWeights = weightEntries.slice(-7);
  const weights = recentWeights.map(([, weight]) => weight);
  const minimumWeight = Math.min(...weights);
  const weightRange = Math.max(...weights) - minimumWeight || 1;
  const weightPoints = recentWeights.map(([date, weight], index) => ({
    date,
    weight,
    x: recentWeights.length === 1 ? 130 : 10 + (index / (recentWeights.length - 1)) * 240,
    y: 52 - ((weight - minimumWeight) / weightRange) * 36,
  }));

  useEffect(() => {
    setSelectedDate(new Date().getFullYear() === year ? toDateKey(new Date()) : makeDateKey(year, 0, 1));
  }, [year]);

  useEffect(() => {
    setWeightInput(selectedWeight?.toString() ?? '');
  }, [selectedDate, selectedWeight]);

  const shiftDay = (amount: number) => {
    const date = new Date(Number(selectedDate.slice(0, 4)), Number(selectedDate.slice(5, 7)) - 1, Number(selectedDate.slice(8)));
    setSelectedDate(toDateKey(addDays(date, amount)));
  };

  const saveWeight = (event: FormEvent) => {
    event.preventDefault();
    const value = Number(weightInput);
    if (value >= 20 && value <= 500) setWeight(selectedDate, value);
  };

  const deleteMeal = (meal: Meal) => {
    if (window.confirm(`Delete “${meal.name}”?`)) removeItem('meals', meal.id);
  };

  return (
    <div className="page food-page">
      <section className="food-date-banner panel">
        <div className="food-date-copy"><span className="food-date-icon"><Utensils size={21} /></span><div><span>YOUR DAILY FOOD JOURNAL</span><h2>{selectedDate === toDateKey(new Date()) ? 'Today, on your plate' : formatFullDate(selectedDate)}</h2></div></div>
        <div className="food-date-actions"><div className="period-nav"><button onClick={() => shiftDay(-1)} aria-label="Previous day"><ChevronLeft size={17} /></button><input type="date" value={selectedDate} onChange={(event) => event.target.value && setSelectedDate(event.target.value)} aria-label="Food journal date" /><button onClick={() => shiftDay(1)} aria-label="Next day"><ChevronRight size={17} /></button></div><button className="text-button" onClick={() => setSelectedDate(toDateKey(new Date()))}>Today</button><button className="button primary small" onClick={() => onOpenModal({ type: 'meal', date: selectedDate })}><Plus size={16} />Log a meal</button></div>
      </section>

      <section className="food-stats-row">
        <div><span className="food-stat-icon mint"><Utensils size={18} /></span><p>Meals logged<strong>{selectedMeals.length}</strong><small>Across your day</small></p></div>
        <div><span className="food-stat-icon blue"><Sparkles size={18} /></span><p>Estimated energy<strong>{calories.toLocaleString()} <small>kcal</small></strong><small>Based on your entries</small></p></div>
        <div><span className="food-stat-icon green"><Leaf size={18} /></span><p>Nourishing choices<strong>{healthyRate}%</strong><small>{healthyCount} of {selectedMeals.length} meals</small></p></div>
        <div><span className="food-stat-icon cyan"><GlassWater size={18} /></span><p>Water intake<strong>{water} <small>glasses</small></strong><small>{Math.min(100, Math.round((water / 8) * 100))}% of daily goal</small></p></div>
        <div><span className="food-stat-icon weight"><Scale size={18} /></span><p>Latest weight<strong>{latestWeight ? latestWeight[1].toFixed(1) : '—'} <small>kg</small></strong><small>{previousWeight ? `${weightChange >= 0 ? '+' : ''}${weightChange.toFixed(1)} kg from previous` : 'Add your first check-in'}</small></p></div>
      </section>

      <section className="food-main-grid">
        <article className="panel meal-journal-panel">
          <SectionHeading title="Meal journal" subtitle="Notice what makes you feel your best" action={<span className="meal-count-badge">{selectedMeals.length} entries</span>} />
          {selectedMeals.length === 0 ? (
            <EmptyState title="A fresh page for this day" description="Log your meals without judgment. A little awareness goes a long way." icon={Utensils} action={<button className="button primary small" onClick={() => onOpenModal({ type: 'meal', date: selectedDate })}><Plus size={15} />Log your first meal</button>} />
          ) : (
            <div className="meal-groups">
              {mealOrder.map((type) => {
                const meals = selectedMeals.filter((meal) => meal.type === type);
                if (!meals.length) return null;
                const Icon = mealIcons[type];
                return (
                  <div className="meal-group" key={type}>
                    <div className="meal-group-heading"><span><Icon size={16} />{capitalize(type)}</span><small>{meals.length} {meals.length === 1 ? 'entry' : 'entries'}</small></div>
                    {meals.map((meal) => (
                      <article className="meal-entry" key={meal.id}>
                        <span className={`meal-entry-icon ${meal.type}`}><Icon size={18} /></span>
                        <div className="meal-entry-copy"><div><strong>{meal.name}</strong>{meal.healthy && <span className="healthy-badge"><Leaf size={11} />Nourishing</span>}</div><small>{meal.calories ? `${meal.calories} kcal` : 'Calories not logged'}{meal.notes ? ` · ${meal.notes}` : ''}</small></div>
                        <div className="card-actions"><button onClick={() => onOpenModal({ type: 'meal', item: meal })} aria-label={`Edit ${meal.name}`}><Pencil size={14} /></button><button className="danger-hover" onClick={() => deleteMeal(meal)} aria-label={`Delete ${meal.name}`}><Trash2 size={14} /></button></div>
                      </article>
                    ))}
                  </div>
                );
              })}
              {mealOrder.filter((type) => !selectedMeals.some((meal) => meal.type === type)).length > 0 && <button className="add-meal-subtle" onClick={() => onOpenModal({ type: 'meal', date: selectedDate })}><Plus size={15} />Add another meal or snack</button>}
            </div>
          )}
        </article>

        <div className="food-side-stack">
          <article className="panel water-panel">
            <SectionHeading title="Water balance" subtitle="A simple glass-by-glass check-in" />
            <div className="water-visual">
              <div className="water-circle" style={{ '--water-level': `${Math.min(100, (water / 8) * 100)}%` } as React.CSSProperties}><Droplets size={28} /><strong>{water}</strong><span>of 8 glasses</span></div>
              <div className="water-controls"><button type="button" onClick={() => setWater(selectedDate, water - 1)} disabled={water === 0} aria-label="Remove a glass"><Minus size={19} /></button><button type="button" onClick={() => setWater(selectedDate, water + 1)} aria-label="Add a glass"><Plus size={19} /></button></div>
            </div>
            <ProgressBar value={(water / 8) * 100} color="#72b7e8" />
            <p className="water-note">{water >= 8 ? 'Daily goal reached. Nicely done!' : `${Math.max(0, 8 - water)} more to reach your daily goal`}</p>
          </article>

          <article className="panel weight-panel">
            <SectionHeading title="Weight check-in" subtitle="A simple record, not a judgment" action={<Scale size={18} className="muted-icon" />} />
            <div className="weight-summary">
              <div><span>LATEST WEIGHT</span><strong>{latestWeight ? latestWeight[1].toFixed(1) : '—'}<small>kg</small></strong></div>
              {previousWeight && <span className="weight-change">{weightChange >= 0 ? '+' : ''}{weightChange.toFixed(1)} kg <small>vs previous</small></span>}
            </div>
            {weightPoints.length > 0 ? (
              <figure className="weight-chart" aria-label="Recent weight trend">
                <svg viewBox="0 0 260 66" role="img" aria-label={`${recentWeights.length} recent weight check-ins`}>
                  <line x1="10" y1="56" x2="250" y2="56" className="weight-chart-base" />
                  {weightPoints.length > 1 && <polyline points={weightPoints.map((point) => `${point.x},${point.y}`).join(' ')} className="weight-chart-line" />}
                  {weightPoints.map((point) => <circle key={point.date} cx={point.x} cy={point.y} r="3.5" className="weight-chart-point"><title>{point.date}: {point.weight.toFixed(1)} kg</title></circle>)}
                </svg>
                <figcaption><span>{recentWeights[0][0].slice(5).split('-').reverse().join('/')}</span><span>Last {recentWeights.length} check-ins</span><span>{recentWeights.at(-1)?.[0].slice(5).split('-').reverse().join('/')}</span></figcaption>
              </figure>
            ) : <p className="weight-empty">Your recent trend will appear after your first check-in.</p>}
            <form className="weight-form" onSubmit={saveWeight}>
              <label><span>Weight for this day</span><div><input type="number" min="20" max="500" step="0.1" required value={weightInput} onChange={(event) => setWeightInput(event.target.value)} placeholder="0.0" aria-label="Weight in kilograms" /><span>kg</span></div></label>
              <button className="button primary small" type="submit">{selectedWeight === undefined ? 'Save weight' : 'Update'}</button>
            </form>
            {selectedWeight !== undefined && <button className="weight-remove" type="button" onClick={() => setWeight(selectedDate, null)}><Trash2 size={12} />Remove this day's entry</button>}
          </article>

          <article className="panel food-habits-panel">
            <SectionHeading title="Food intentions" subtitle={`${foodCheckins} of ${foodHabits.length} kept today`} action={<button className="icon-button" onClick={() => onOpenModal({ type: 'habit' })} aria-label="Add a food habit"><Plus size={16} /></button>} />
            {foodHabits.length === 0 ? <p className="drawer-empty">Add a habit with the Food category to see it here.</p> : <div className="food-habit-list">{foodHabits.map((habit) => {
              const done = data.habitLogs[habit.id]?.includes(selectedDate);
              return <button type="button" className={done ? 'done' : ''} key={habit.id} onClick={() => toggleHabit(habit.id, selectedDate)}><HabitIconBadge habit={habit} size="small" /><span>{habit.name}</span><i className="check-control" style={done ? { backgroundColor: habit.color, borderColor: habit.color } : undefined}>{done && <Check size={12} />}</i></button>;
            })}</div>}
          </article>
        </div>
      </section>

      <section className="panel food-week-panel">
        <SectionHeading title="Your week in wellbeing" subtitle="Meals, water, and consistency — together" />
        <div className="food-week-grid">
          {weekDays.map((day) => {
            const key = toDateKey(day);
            const meals = data.meals.filter((meal) => meal.date === key);
            const healthy = meals.filter((meal) => meal.healthy).length;
            const score = meals.length ? Math.round((healthy / meals.length) * 100) : 0;
            const glasses = data.waterLogs[key] ?? 0;
            return <button type="button" className={`food-week-day ${key === selectedDate ? 'selected' : ''}`} key={key} onClick={() => setSelectedDate(key)}><span>{day.toLocaleDateString('en-US', { weekday: 'short' })}</span><strong>{day.getDate()}</strong><div className="week-score-track"><i style={{ height: `${Math.max(3, score)}%` }} /></div><small>{meals.length} meals</small><em><Droplets size={11} />{glasses}</em></button>;
          })}
        </div>
      </section>
    </div>
  );
}
