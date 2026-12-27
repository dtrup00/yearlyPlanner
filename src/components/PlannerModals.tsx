import { useRef, useState, type FormEvent } from 'react';
import {
  CalendarDays,
  CheckSquare2,
  ChefHat,
  CircleDollarSign,
  Download,
  FileJson,
  HardDrive,
  Plus,
  RotateCcw,
  ShieldCheck,
  Target,
  Trash2,
  TrendingUp,
  Upload,
  type LucideIcon,
} from 'lucide-react';
import { usePlanner } from '../context/PlannerContext';
import { makeDateKey, toDateKey } from '../lib/dates';
import { capitalize, createId } from '../lib/utils';
import type {
  CalendarEvent,
  Expense,
  Goal,
  Habit,
  HabitIcon,
  Investment,
  Meal,
  ModalState,
  ModalType,
  PlannerItem,
} from '../types';
import { Modal } from './Modal';

interface PlannerModalsProps {
  modal: ModalState;
  year: number;
  onClose: () => void;
  onChange: (modal: ModalState) => void;
}

const colors = ['#79c9a5', '#82aaff', '#b69cf6', '#e6b86a', '#e78b91', '#72b7e8'];

function FormActions({ onClose, editing, label }: { onClose: () => void; editing: boolean; label: string }) {
  return <div className="modal-actions"><button className="button ghost" type="button" onClick={onClose}>Cancel</button><button className="button primary" type="submit">{editing ? 'Save changes' : `Add ${label}`}</button></div>;
}

function EventForm({ item, date, onClose }: { item?: CalendarEvent; date?: string; onClose: () => void }) {
  const { addItem, updateItem } = usePlanner();
  const [title, setTitle] = useState(item?.title ?? '');
  const [eventDate, setEventDate] = useState(item?.date ?? date ?? toDateKey(new Date()));
  const [time, setTime] = useState(item?.time ?? '09:00');
  const [category, setCategory] = useState<CalendarEvent['category']>(item?.category ?? 'personal');
  const [notes, setNotes] = useState(item?.notes ?? '');

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const value: CalendarEvent = { id: item?.id ?? createId(), title: title.trim(), date: eventDate, time, category, notes: notes.trim() };
    if (item) updateItem('events', value); else addItem('events', value);
    onClose();
  };

  return <Modal title={item ? 'Edit event' : 'Plan a moment'} description="Make space for what matters." onClose={onClose}><form onSubmit={submit} className="planner-form">
    <label className="field full"><span>Event name</span><input autoFocus required maxLength={100} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="What are you looking forward to?" /></label>
    <div className="form-grid"><label className="field"><span>Date</span><input required type="date" value={eventDate} onChange={(e) => setEventDate(e.target.value)} /></label><label className="field"><span>Time</span><input type="time" value={time} onChange={(e) => setTime(e.target.value)} /></label></div>
    <label className="field full"><span>Category</span><select value={category} onChange={(e) => setCategory(e.target.value as CalendarEvent['category'])}>{['personal', 'work', 'health', 'family', 'travel'].map((value) => <option key={value}>{capitalize(value)}</option>)}</select></label>
    <label className="field full"><span>Notes <small>Optional</small></span><textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Add a detail, address, or reminder…" /></label>
    <FormActions onClose={onClose} editing={!!item} label="event" />
  </form></Modal>;
}

function GoalForm({ item, date, year, onClose }: { item?: Goal; date?: string; year: number; onClose: () => void }) {
  const { addItem, updateItem } = usePlanner();
  const [title, setTitle] = useState(item?.title ?? '');
  const [category, setCategory] = useState<Goal['category']>(item?.category ?? 'personal');
  const [targetDate, setTargetDate] = useState(item?.targetDate ?? date ?? makeDateKey(year, 11, 31));
  const [progress, setProgress] = useState(item?.progress ?? 0);
  const [color, setColor] = useState(item?.color ?? colors[0]);
  const [notes, setNotes] = useState(item?.notes ?? '');

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const value: Goal = { id: item?.id ?? createId(), title: title.trim(), category, targetDate, progress, color, notes: notes.trim() };
    if (item) updateItem('goals', value); else addItem('goals', value);
    onClose();
  };

  return <Modal title={item ? 'Edit your goal' : 'Set a new intention'} description="Choose something meaningful and make the next step visible." onClose={onClose}><form onSubmit={submit} className="planner-form">
    <label className="field full"><span>Goal</span><input autoFocus required maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="What do you want to achieve?" /></label>
    <div className="form-grid"><label className="field"><span>Category</span><select value={category} onChange={(e) => setCategory(e.target.value as Goal['category'])}>{['personal', 'health', 'career', 'finance', 'learning'].map((value) => <option key={value}>{capitalize(value)}</option>)}</select></label><label className="field"><span>Target date</span><input required type="date" value={targetDate} onChange={(e) => setTargetDate(e.target.value)} /></label></div>
    <label className="field full"><span>Notes <small>Optional</small></span><textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Why does this matter? What is your next step?" /></label>
    <div className="field full"><span>Accent color</span><div className="color-swatches">{colors.map((value) => <button type="button" key={value} className={color === value ? 'selected' : ''} style={{ backgroundColor: value }} onClick={() => setColor(value)} aria-label={`Use ${value} accent color`} />)}</div></div>
    <label className="field full range-field"><span>Current progress <strong>{progress}%</strong></span><input type="range" min="0" max="100" value={progress} style={{ accentColor: color }} onChange={(e) => setProgress(Number(e.target.value))} /></label>
    <FormActions onClose={onClose} editing={!!item} label="goal" />
  </form></Modal>;
}

function HabitForm({ item, onClose }: { item?: Habit; onClose: () => void }) {
  const { addItem, updateItem } = usePlanner();
  const [name, setName] = useState(item?.name ?? '');
  const [category, setCategory] = useState<Habit['category']>(item?.category ?? 'health');
  const [icon, setIcon] = useState<HabitIcon>(item?.icon ?? 'activity');
  const [color, setColor] = useState(item?.color ?? colors[0]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const value: Habit = { id: item?.id ?? createId(), name: name.trim(), category, icon, color };
    if (item) updateItem('habits', value); else addItem('habits', value);
    onClose();
  };

  return <Modal title={item ? 'Edit your habit' : 'Build a daily habit'} description="Keep it simple enough to repeat on your busiest days." onClose={onClose}><form onSubmit={submit} className="planner-form">
    <label className="field full"><span>Habit name</span><input autoFocus required maxLength={80} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Walk for 20 minutes" /></label>
    <div className="form-grid"><label className="field"><span>Category</span><select value={category} onChange={(e) => setCategory(e.target.value as Habit['category'])}>{['health', 'learning', 'food', 'mindfulness', 'productivity'].map((value) => <option key={value}>{capitalize(value)}</option>)}</select></label><label className="field"><span>Icon</span><select value={icon} onChange={(e) => setIcon(e.target.value as HabitIcon)}>{['activity', 'book', 'water', 'food', 'sleep', 'mind', 'custom'].map((value) => <option key={value}>{capitalize(value)}</option>)}</select></label></div>
    <div className="field full"><span>Habit color</span><div className="color-swatches">{colors.map((value) => <button type="button" key={value} className={color === value ? 'selected' : ''} style={{ backgroundColor: value }} onClick={() => setColor(value)} aria-label={`Use ${value} habit color`} />)}</div></div>
    <div className="form-note"><CheckSquare2 size={16} /><span>You can check in from the Habits page, calendar day view, or dashboard.</span></div>
    <FormActions onClose={onClose} editing={!!item} label="habit" />
  </form></Modal>;
}

function ExpenseForm({ item, date, onClose }: { item?: Expense; date?: string; onClose: () => void }) {
  const { addItem, updateItem, data } = usePlanner();
  const [title, setTitle] = useState(item?.title ?? '');
  const [expenseDate, setExpenseDate] = useState(item?.date ?? date ?? toDateKey(new Date()));
  const [category, setCategory] = useState<Expense['category']>(item?.category ?? 'other');
  const [amount, setAmount] = useState(item?.amount.toString() ?? '');
  const [notes, setNotes] = useState(item?.notes ?? '');

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const value: Expense = { id: item?.id ?? createId(), title: title.trim(), date: expenseDate, category, amount: Number(amount), notes: notes.trim() };
    if (item) updateItem('expenses', value); else addItem('expenses', value);
    onClose();
  };

  return <Modal title={item ? 'Edit expense' : 'Record an expense'} description={`A clear record in ${data.settings.currency}, without the spreadsheets.`} onClose={onClose}><form onSubmit={submit} className="planner-form">
    <label className="field full"><span>Expense name</span><input autoFocus required maxLength={100} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Groceries" /></label>
    <div className="form-grid"><label className="field"><span>Amount ({data.settings.currency})</span><input required type="number" min="0" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" /></label><label className="field"><span>Date</span><input required type="date" value={expenseDate} onChange={(e) => setExpenseDate(e.target.value)} /></label></div>
    <label className="field full"><span>Category</span><select value={category} onChange={(e) => setCategory(e.target.value as Expense['category'])}>{['housing', 'food', 'transport', 'health', 'entertainment', 'shopping', 'other'].map((value) => <option key={value}>{capitalize(value)}</option>)}</select></label>
    <label className="field full"><span>Notes <small>Optional</small></span><textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Add any useful context…" /></label>
    <FormActions onClose={onClose} editing={!!item} label="expense" />
  </form></Modal>;
}

function InvestmentForm({ item, date, onClose }: { item?: Investment; date?: string; onClose: () => void }) {
  const { addItem, updateItem, data } = usePlanner();
  const [name, setName] = useState(item?.name ?? '');
  const [type, setType] = useState<Investment['type']>(item?.type ?? 'index fund');
  const [invested, setInvested] = useState(item?.invested.toString() ?? '');
  const [currentValue, setCurrentValue] = useState(item?.currentValue.toString() ?? '');
  const [investmentDate, setInvestmentDate] = useState(item?.date ?? date ?? toDateKey(new Date()));
  const [notes, setNotes] = useState(item?.notes ?? '');
  const gain = Number(currentValue || 0) - Number(invested || 0);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const value: Investment = { id: item?.id ?? createId(), name: name.trim(), type, invested: Number(invested), currentValue: Number(currentValue), date: investmentDate, notes: notes.trim() };
    if (item) updateItem('investments', value); else addItem('investments', value);
    onClose();
  };

  return <Modal title={item ? 'Update investment' : 'Add an investment'} description="Track your holdings manually. Nothing connects to a financial institution." onClose={onClose}><form onSubmit={submit} className="planner-form">
    <label className="field full"><span>Investment name</span><input autoFocus required maxLength={100} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Global index fund" /></label>
    <div className="form-grid"><label className="field"><span>Type</span><select value={type} onChange={(e) => setType(e.target.value as Investment['type'])}>{['index fund', 'stocks', 'retirement', 'bonds', 'crypto', 'other'].map((value) => <option key={value}>{capitalize(value)}</option>)}</select></label><label className="field"><span>Start date</span><input required type="date" value={investmentDate} onChange={(e) => setInvestmentDate(e.target.value)} /></label></div>
    <div className="form-grid"><label className="field"><span>Amount invested ({data.settings.currency})</span><input required type="number" min="0" step="0.01" value={invested} onChange={(e) => setInvested(e.target.value)} placeholder="0.00" /></label><label className="field"><span>Current value ({data.settings.currency})</span><input required type="number" min="0" step="0.01" value={currentValue} onChange={(e) => setCurrentValue(e.target.value)} placeholder="0.00" /></label></div>
    {(invested || currentValue) && <div className={`investment-preview ${gain >= 0 ? 'positive' : 'negative'}`}><TrendingUp size={16} /><span>Current {gain >= 0 ? 'gain' : 'loss'}</span><strong>{gain >= 0 ? '+' : '−'}{Math.abs(gain).toFixed(2)} {data.settings.currency}</strong></div>}
    <label className="field full"><span>Notes <small>Optional</small></span><textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Your strategy or a useful reminder…" /></label>
    <FormActions onClose={onClose} editing={!!item} label="investment" />
  </form></Modal>;
}

function MealForm({ item, date, onClose }: { item?: Meal; date?: string; onClose: () => void }) {
  const { addItem, updateItem } = usePlanner();
  const [name, setName] = useState(item?.name ?? '');
  const [mealDate, setMealDate] = useState(item?.date ?? date ?? toDateKey(new Date()));
  const [type, setType] = useState<Meal['type']>(item?.type ?? 'breakfast');
  const [calories, setCalories] = useState(item?.calories?.toString() ?? '');
  const [healthy, setHealthy] = useState(item?.healthy ?? true);
  const [notes, setNotes] = useState(item?.notes ?? '');

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const value: Meal = { id: item?.id ?? createId(), name: name.trim(), date: mealDate, type, calories: calories ? Number(calories) : undefined, healthy, notes: notes.trim() };
    if (item) updateItem('meals', value); else addItem('meals', value);
    onClose();
  };

  return <Modal title={item ? 'Edit meal' : 'Log a meal'} description="A little awareness, never judgment." onClose={onClose}><form onSubmit={submit} className="planner-form">
    <label className="field full"><span>What did you have?</span><input autoFocus required maxLength={120} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Veggie grain bowl" /></label>
    <div className="form-grid"><label className="field"><span>Meal</span><select value={type} onChange={(e) => setType(e.target.value as Meal['type'])}>{['breakfast', 'lunch', 'dinner', 'snack'].map((value) => <option key={value}>{capitalize(value)}</option>)}</select></label><label className="field"><span>Date</span><input required type="date" value={mealDate} onChange={(e) => setMealDate(e.target.value)} /></label></div>
    <label className="field full"><span>Estimated calories <small>Optional</small></span><input type="number" min="0" step="1" value={calories} onChange={(e) => setCalories(e.target.value)} placeholder="No nutrition service needed" /></label>
    <label className="toggle-field"><span><strong>A nourishing choice</strong><small>Use this label in the way that works for you.</small></span><input type="checkbox" checked={healthy} onChange={(e) => setHealthy(e.target.checked)} /><i /></label>
    <label className="field full"><span>Notes <small>Optional</small></span><textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="How did it make you feel?" /></label>
    <FormActions onClose={onClose} editing={!!item} label="meal" />
  </form></Modal>;
}

const quickAddOptions: Array<{ type: ModalType; label: string; description: string; icon: LucideIcon; tone: string }> = [
  { type: 'event', label: 'Calendar event', description: 'A date, trip, or important moment', icon: CalendarDays, tone: 'blue' },
  { type: 'goal', label: 'Annual goal', description: 'Something meaningful to work toward', icon: Target, tone: 'mint' },
  { type: 'habit', label: 'Daily habit', description: 'A small action to repeat and track', icon: CheckSquare2, tone: 'purple' },
  { type: 'expense', label: 'Expense', description: 'Record spending by date and category', icon: CircleDollarSign, tone: 'amber' },
  { type: 'investment', label: 'Investment', description: 'Track a holding and its current value', icon: TrendingUp, tone: 'green' },
  { type: 'meal', label: 'Meal', description: 'Add to your daily food journal', icon: ChefHat, tone: 'rose' },
];

function QuickAdd({ onChange, onClose, date, year }: { onChange: (modal: ModalState) => void; onClose: () => void; date?: string; year: number }) {
  const defaultDate = year === new Date().getFullYear() ? toDateKey(new Date()) : makeDateKey(year, 0, 1);
  return <Modal title="What would you like to add?" description="One small update keeps your whole year in perspective." onClose={onClose} wide><div className="quick-add-grid">{quickAddOptions.map(({ type, label, description, icon: Icon, tone }) => <button type="button" className="quick-add-option" key={type} onClick={() => onChange({ type, date: type === 'goal' ? makeDateKey(year, 11, 31) : date ?? defaultDate })}><span className={`quick-add-option-icon ${tone}`}><Icon size={21} /></span><span><strong>{label}</strong><small>{description}</small></span><Plus size={16} /></button>)}</div><div className="quick-add-footer"><ShieldCheck size={14} />Everything you add is stored only in this browser.</div></Modal>;
}

function SettingsForm({ onClose }: { onClose: () => void }) {
  const { data, updateSettings, importData, restoreSample, clearAll } = usePlanner();
  const [name, setName] = useState(data.settings.name);
  const [currency, setCurrency] = useState(data.settings.currency);
  const [status, setStatus] = useState('');
  const fileInput = useRef<HTMLInputElement>(null);

  const save = (event: FormEvent) => {
    event.preventDefault();
    updateSettings({ name: name.trim() || 'there', currency });
    setStatus('Preferences saved.');
  };

  const exportData = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `yearly-planner-backup-${toDateKey(new Date())}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
    setStatus('Backup downloaded.');
  };

  const readBackup = async (file?: File) => {
    if (!file) return;
    try {
      importData(JSON.parse(await file.text()));
      setStatus('Backup imported successfully.');
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'This backup could not be imported.');
    } finally {
      if (fileInput.current) fileInput.current.value = '';
    }
  };

  return <Modal title="Preferences & your data" description="Make Yearly feel like yours, and keep a backup close by." onClose={onClose}><form className="planner-form" onSubmit={save}>
    <div className="settings-profile"><span>{(name.trim().charAt(0) || 'Y').toUpperCase()}</span><div><strong>Your personal workspace</strong><small>No account. No cloud. Just your plans.</small></div></div>
    <div className="form-grid"><label className="field"><span>Your name</span><input required value={name} maxLength={40} onChange={(e) => setName(e.target.value)} /></label><label className="field"><span>Currency</span><select value={currency} onChange={(e) => setCurrency(e.target.value)}>{['USD', 'EUR', 'GBP', 'INR', 'CAD', 'AUD', 'JPY'].map((value) => <option key={value}>{value}</option>)}</select></label></div>
    <button className="button primary settings-save" type="submit">Save preferences</button>
  </form>
  <div className="settings-section"><div className="settings-section-heading"><HardDrive size={18} /><div><h3>Backup & restore</h3><p>Move your planner to another browser with a JSON file.</p></div></div><div className="settings-data-buttons"><button className="button secondary" onClick={exportData}><Download size={16} />Export backup</button><button className="button secondary" onClick={() => fileInput.current?.click()}><Upload size={16} />Import backup</button><input ref={fileInput} hidden type="file" accept="application/json,.json" onChange={(e) => readBackup(e.target.files?.[0])} /></div><div className="file-note"><FileJson size={13} />Includes events, goals, habits, finance, and food data.</div></div>
  <div className="settings-section danger-zone"><div className="settings-section-heading"><RotateCcw size={18} /><div><h3>Start fresh</h3><p>Restore the sample workspace or remove all your entries.</p></div></div><div className="settings-data-buttons"><button className="button secondary" onClick={() => { if (window.confirm('Replace the current workspace with sample data? Export a backup first if needed.')) { restoreSample(); onClose(); } }}><RotateCcw size={15} />Restore sample</button><button className="button danger" onClick={() => { if (window.confirm('Permanently clear all planner entries? Export a backup first if needed.')) { clearAll(); onClose(); } }}><Trash2 size={15} />Clear all data</button></div></div>
  {status && <p className="settings-status" role="status">{status}</p>}
  </Modal>;
}

export function PlannerModals({ modal, year, onClose, onChange }: PlannerModalsProps) {
  const item: PlannerItem | undefined = modal.item;
  switch (modal.type) {
    case 'event': return <EventForm item={item as CalendarEvent | undefined} date={modal.date} onClose={onClose} />;
    case 'goal': return <GoalForm item={item as Goal | undefined} date={modal.date} year={year} onClose={onClose} />;
    case 'habit': return <HabitForm item={item as Habit | undefined} onClose={onClose} />;
    case 'expense': return <ExpenseForm item={item as Expense | undefined} date={modal.date} onClose={onClose} />;
    case 'investment': return <InvestmentForm item={item as Investment | undefined} date={modal.date} onClose={onClose} />;
    case 'meal': return <MealForm item={item as Meal | undefined} date={modal.date} onClose={onClose} />;
    case 'settings': return <SettingsForm onClose={onClose} />;
    case 'quick-add': return <QuickAdd onChange={onChange} onClose={onClose} date={modal.date} year={year} />;
  }
}
