import { CalendarDays, CheckCircle2, Flag, Pencil, Plus, Target, Trash2, Trophy } from 'lucide-react';
import { usePlanner } from '../context/PlannerContext';
import { formatShortDate } from '../lib/dates';
import { getGoalStats } from '../lib/utils';
import type { Goal, ModalState } from '../types';
import { EmptyState, ProgressBar } from '../components/UI';

export function Goals({ year, onOpenModal }: { year: number; onOpenModal: (modal: ModalState) => void }) {
  const { data, updateItem, removeItem } = usePlanner();
  const stats = getGoalStats(data.goals, year);

  const removeGoal = (goal: Goal) => {
    if (window.confirm(`Delete “${goal.title}”? This cannot be undone.`)) removeItem('goals', goal.id);
  };

  return (
    <div className="page goals-page">
      <section className="goal-summary-banner">
        <div className="goal-summary-intro">
          <span className="summary-icon"><Trophy size={23} /></span>
          <div><span>YOUR {year} AMBITIONS</span><h2>Progress, not perfection.</h2><p>Every small step is part of something bigger.</p></div>
        </div>
        <div className="goal-summary-stats">
          <div><strong>{stats.annual.length}</strong><span>Total goals</span></div>
          <div><strong>{stats.active}</strong><span>In progress</span></div>
          <div><strong>{stats.completed}</strong><span>Completed</span></div>
          <div><strong>{stats.average}%</strong><span>Avg. progress</span></div>
        </div>
        <button className="button primary" type="button" onClick={() => onOpenModal({ type: 'goal', date: `${year}-12-31` })}><Plus size={17} />New goal</button>
      </section>

      {stats.annual.length === 0 ? (
        <div className="panel large-empty">
          <EmptyState
            title={`What will make ${year} meaningful?`}
            description="Choose a few goals that matter, set a target, and make your progress visible."
            icon={Flag}
            action={<button className="button primary" onClick={() => onOpenModal({ type: 'goal', date: `${year}-12-31` })}><Plus size={16} />Create your first goal</button>}
          />
        </div>
      ) : (
        <section className="goals-grid">
          {stats.annual.map((goal, index) => (
            <article className={`goal-card ${goal.progress >= 100 ? 'goal-complete' : ''}`} key={goal.id} style={{ '--goal-color': goal.color } as React.CSSProperties}>
              <div className="goal-card-top">
                <span className="goal-number">{String(index + 1).padStart(2, '0')}</span>
                <span className={`category-pill ${goal.category}`}>{goal.category}</span>
                <div className="card-actions">
                  <button type="button" onClick={() => onOpenModal({ type: 'goal', item: goal })} aria-label={`Edit ${goal.title}`}><Pencil size={15} /></button>
                  <button type="button" className="danger-hover" onClick={() => removeGoal(goal)} aria-label={`Delete ${goal.title}`}><Trash2 size={15} /></button>
                </div>
              </div>
              <div className="goal-card-icon" style={{ color: goal.color, backgroundColor: `${goal.color}12` }}>
                {goal.progress >= 100 ? <CheckCircle2 size={24} /> : <Target size={24} />}
              </div>
              <h3>{goal.title}</h3>
              <p>{goal.notes || 'No notes yet. Keep your next step clear and achievable.'}</p>
              <div className="goal-target"><CalendarDays size={14} /><span>Target</span><strong>{formatShortDate(goal.targetDate)}</strong></div>
              <div className="goal-progress-label"><span>{goal.progress >= 100 ? 'Goal achieved' : 'Your progress'}</span><strong>{goal.progress}%</strong></div>
              <ProgressBar value={goal.progress} color={goal.color} />
              <div className="goal-range-row">
                <span>Update progress</span>
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="1"
                  value={goal.progress}
                  aria-label={`Update progress for ${goal.title}`}
                  style={{ accentColor: goal.color }}
                  onChange={(event) => updateItem('goals', { ...goal, progress: Number(event.target.value) })}
                />
              </div>
            </article>
          ))}
          <button className="add-goal-card" type="button" onClick={() => onOpenModal({ type: 'goal', date: `${year}-12-31` })}>
            <span><Plus size={23} /></span>
            <strong>Make room for another ambition</strong>
            <small>Add a new goal for {year}</small>
          </button>
        </section>
      )}
    </div>
  );
}
