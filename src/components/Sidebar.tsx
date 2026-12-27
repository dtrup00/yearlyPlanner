import {
  CalendarDays,
  CheckSquare2,
  ChefHat,
  CircleDollarSign,
  LayoutDashboard,
  Settings,
  Target,
  type LucideIcon,
} from 'lucide-react';
import type { Page } from '../types';

const primaryNav: Array<{ page: Page; label: string; icon: LucideIcon }> = [
  { page: 'dashboard', label: 'Overview', icon: LayoutDashboard },
  { page: 'calendar', label: 'Year calendar', icon: CalendarDays },
  { page: 'goals', label: 'Annual goals', icon: Target },
];

const trackerNav: Array<{ page: Page; label: string; icon: LucideIcon }> = [
  { page: 'habits', label: 'Daily habits', icon: CheckSquare2 },
  { page: 'finance', label: 'Finance', icon: CircleDollarSign },
  { page: 'food', label: 'Food & wellbeing', icon: ChefHat },
];

export function Sidebar({ activePage, onNavigate, onSettings }: { activePage: Page; onNavigate: (page: Page) => void; onSettings: () => void }) {
  const renderLink = ({ page, label, icon: Icon }: { page: Page; label: string; icon: LucideIcon }) => (
    <button
      key={page}
      type="button"
      className={`nav-link ${activePage === page ? 'active' : ''}`}
      onClick={() => onNavigate(page)}
      aria-label={label}
      title={label}
      aria-current={activePage === page ? 'page' : undefined}
    >
      <Icon size={19} strokeWidth={1.7} />
      <span>{label}</span>
      {activePage === page && <span className="nav-active-dot" />}
    </button>
  );

  return (
    <aside className="sidebar">
      <button className="brand" type="button" onClick={() => onNavigate('dashboard')} aria-label="Yearly home">
        <span className="brand-mark"><span>Y</span></span>
        <span className="brand-copy"><strong>yearly<span>.</span></strong><small>Your life, in perspective</small></span>
      </button>

      <nav className="sidebar-nav" aria-label="Main navigation">
        <span className="nav-label">PLAN</span>
        {primaryNav.map(renderLink)}
        <span className="nav-label tracker-label">TRACK</span>
        {trackerNav.map(renderLink)}
      </nav>

      <div className="sidebar-bottom">
        <div className="local-note">
          <span className="status-dot" />
          <div><strong>Private by design</strong><span>Saved on this device</span></div>
        </div>
        <button className="nav-link settings-link" type="button" onClick={onSettings} aria-label="Preferences and data" title="Preferences and data">
          <Settings size={18} strokeWidth={1.7} />
          <span>Preferences & data</span>
        </button>
        <div className="sidebar-year">YEARLY PLANNER <span>•</span> {new Date().getFullYear()}</div>
      </div>
    </aside>
  );
}
