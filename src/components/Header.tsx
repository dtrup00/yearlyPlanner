import { ChevronLeft, ChevronRight, Plus, Sparkles } from 'lucide-react';
import type { Page } from '../types';
import { clampYear } from '../lib/dates';

const pageMeta: Record<Page, { eyebrow: string; title: string; description: string }> = {
  dashboard: { eyebrow: 'YOUR PERSONAL SPACE', title: 'Overview', description: 'The big picture, without losing sight of today.' },
  calendar: { eyebrow: 'PLAN YOUR YEAR', title: 'Year calendar', description: 'Every important moment, all in one view.' },
  goals: { eyebrow: 'TURN INTENTIONS INTO ACTION', title: 'Annual goals', description: 'Define what matters and keep moving forward.' },
  habits: { eyebrow: 'CONSISTENCY OVER PERFECTION', title: 'Daily habits', description: 'Small actions that quietly shape your year.' },
  finance: { eyebrow: 'KNOW YOUR NUMBERS', title: 'Finance', description: 'A calmer, clearer view of your money.' },
  food: { eyebrow: 'NOURISH YOUR EVERYDAY', title: 'Food & wellbeing', description: 'Simple awareness for a healthier rhythm.' },
};

export function Header({ page, year, onYearChange, onQuickAdd }: { page: Page; year: number; onYearChange: (year: number) => void; onQuickAdd: () => void }) {
  const meta = pageMeta[page];
  return (
    <header className="topbar">
      <div className="page-title">
        <span>{meta.eyebrow}</span>
        <h1>{meta.title}</h1>
        <p>{meta.description}</p>
      </div>
      <div className="topbar-actions">
        <div className="year-switcher" aria-label="Selected planner year">
          <button type="button" onClick={() => onYearChange(clampYear(year - 1))} aria-label="Previous year"><ChevronLeft size={17} /></button>
          <span>{year}</span>
          <button type="button" onClick={() => onYearChange(clampYear(year + 1))} aria-label="Next year"><ChevronRight size={17} /></button>
        </div>
        <button className="button primary quick-add" type="button" onClick={onQuickAdd}>
          <Plus size={18} />
          <span>Quick add</span>
          <Sparkles size={13} className="quick-add-spark" />
        </button>
      </div>
    </header>
  );
}
