import { useEffect, useState } from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  CircleDollarSign,
  Landmark,
  Pencil,
  PiggyBank,
  Plus,
  ReceiptText,
  ShieldCheck,
  Trash2,
  TrendingUp,
  WalletCards,
} from 'lucide-react';
import { usePlanner } from '../context/PlannerContext';
import { formatShortDate, MONTHS } from '../lib/dates';
import { capitalize, formatCurrency, getCategorySpending, getInvestmentStats, getMonthlyExpenses, getMonthlySpending, sumExpenses } from '../lib/utils';
import type { Expense, Investment, ModalState } from '../types';
import { CategoryBreakdown, SpendingChart } from '../components/Charts';
import { EmptyState, SectionHeading, StatCard } from '../components/UI';

export function Finance({ year, onOpenModal }: { year: number; onOpenModal: (modal: ModalState) => void }) {
  const { data, removeItem } = usePlanner();
  const [tab, setTab] = useState<'expenses' | 'investments'>('expenses');
  const [month, setMonth] = useState(new Date().getFullYear() === year ? new Date().getMonth() : 0);
  const currency = data.settings.currency;
  const monthExpenses = getMonthlyExpenses(data.expenses, year, month).sort((a, b) => b.date.localeCompare(a.date));
  const annualExpenses = data.expenses.filter((expense) => Number(expense.date.slice(0, 4)) === year);
  const monthlySpending = getMonthlySpending(data.expenses, year);
  const investmentStats = getInvestmentStats(data.investments);
  const averageMonthly = annualExpenses.length ? sumExpenses(annualExpenses) / (new Date().getFullYear() === year ? new Date().getMonth() + 1 : 12) : 0;

  useEffect(() => setMonth(new Date().getFullYear() === year ? new Date().getMonth() : 0), [year]);

  const deleteExpense = (expense: Expense) => {
    if (window.confirm(`Delete “${expense.title}”?`)) removeItem('expenses', expense.id);
  };
  const deleteInvestment = (investment: Investment) => {
    if (window.confirm(`Delete “${investment.name}” from your portfolio?`)) removeItem('investments', investment.id);
  };

  return (
    <div className="page finance-page">
      <section className="finance-tabs-row">
        <div className="segmented-control" role="tablist" aria-label="Finance sections">
          <button role="tab" aria-selected={tab === 'expenses'} className={tab === 'expenses' ? 'active' : ''} onClick={() => setTab('expenses')}><ReceiptText size={16} />Expenses</button>
          <button role="tab" aria-selected={tab === 'investments'} className={tab === 'investments' ? 'active' : ''} onClick={() => setTab('investments')}><TrendingUp size={16} />Investments</button>
        </div>
        <button className="button primary small" onClick={() => onOpenModal({ type: tab === 'expenses' ? 'expense' : 'investment', date: `${year}-${String(month + 1).padStart(2, '0')}-01` })}><Plus size={16} />Add {tab === 'expenses' ? 'expense' : 'investment'}</button>
      </section>

      {tab === 'expenses' ? (
        <>
          <section className="stats-grid finance-stats">
            <StatCard label={`${MONTHS[month]} spending`} value={formatCurrency(sumExpenses(monthExpenses), currency, true)} detail={`${monthExpenses.length} transactions this month`} icon={WalletCards} tone="blue" />
            <StatCard label={`${year} spending`} value={formatCurrency(sumExpenses(annualExpenses), currency, true)} detail="Across all categories" icon={ReceiptText} tone="amber" />
            <StatCard label="Monthly average" value={formatCurrency(averageMonthly, currency, true)} detail="Based on recorded months" icon={CircleDollarSign} tone="mint" />
            <StatCard label="Investment value" value={formatCurrency(investmentStats.currentValue, currency, true)} detail={`${investmentStats.returnRate >= 0 ? '+' : ''}${investmentStats.returnRate.toFixed(1)}% total return`} icon={PiggyBank} tone="purple" />
          </section>

          <section className="finance-chart-grid">
            <article className="panel annual-spending-panel">
              <SectionHeading title="Annual cash flow" subtitle={`How your spending moved through ${year}`} />
              <SpendingChart values={monthlySpending} currency={currency} />
            </article>
            <article className="panel category-panel">
              <SectionHeading title="Where it went" subtitle={`${MONTHS[month]} by category`} />
              <CategoryBreakdown data={getCategorySpending(monthExpenses)} currency={currency} />
            </article>
          </section>

          <section className="panel transactions-panel">
            <SectionHeading
              title="Expense ledger"
              subtitle="A clear record of where your money went"
              action={<div className="period-nav compact"><button onClick={() => setMonth((month + 11) % 12)} aria-label="Previous month"><ChevronLeft size={15} /></button><strong>{MONTHS[month]} {year}</strong><button onClick={() => setMonth((month + 1) % 12)} aria-label="Next month"><ChevronRight size={15} /></button></div>}
            />
            {monthExpenses.length === 0 ? (
              <EmptyState title="No expenses this month" description="Add an expense to start understanding your spending." icon={ReceiptText} action={<button className="button secondary small" onClick={() => onOpenModal({ type: 'expense', date: `${year}-${String(month + 1).padStart(2, '0')}-01` })}><Plus size={15} />Add expense</button>} />
            ) : (
              <div className="transaction-table">
                <div className="transaction-header"><span>TRANSACTION</span><span>CATEGORY</span><span>DATE</span><span>AMOUNT</span><span /></div>
                {monthExpenses.map((expense) => (
                  <div className="transaction-row" key={expense.id}>
                    <div className="transaction-name"><span className={`expense-icon ${expense.category}`}><ReceiptText size={17} /></span><div><strong>{expense.title}</strong>{expense.notes && <small>{expense.notes}</small>}</div></div>
                    <span><i className={`category-pill ${expense.category}`}>{capitalize(expense.category)}</i></span>
                    <span className="table-date">{formatShortDate(expense.date)}</span>
                    <strong className="expense-amount">−{formatCurrency(expense.amount, currency)}</strong>
                    <div className="card-actions"><button onClick={() => onOpenModal({ type: 'expense', item: expense })} aria-label={`Edit ${expense.title}`}><Pencil size={14} /></button><button className="danger-hover" onClick={() => deleteExpense(expense)} aria-label={`Delete ${expense.title}`}><Trash2 size={14} /></button></div>
                  </div>
                ))}
                <div className="transaction-total"><span>{monthExpenses.length} transactions</span><div><span>Month total</span><strong>{formatCurrency(sumExpenses(monthExpenses), currency)}</strong></div></div>
              </div>
            )}
          </section>
        </>
      ) : (
        <>
          <section className="portfolio-hero">
            <div className="portfolio-main"><span>TOTAL PORTFOLIO VALUE</span><h2>{formatCurrency(investmentStats.currentValue, currency)}</h2><p className={investmentStats.gain >= 0 ? 'positive' : 'negative'}>{investmentStats.gain >= 0 ? <ArrowUpRight size={17} /> : <ArrowDownRight size={17} />}{formatCurrency(Math.abs(investmentStats.gain), currency)} <span>({investmentStats.returnRate >= 0 ? '+' : ''}{investmentStats.returnRate.toFixed(2)}%)</span> all time</p></div>
            <div className="portfolio-summary"><div><span>Total invested</span><strong>{formatCurrency(investmentStats.invested, currency)}</strong></div><div><span>Holdings</span><strong>{data.investments.length}</strong></div><div><span>Best performer</span><strong>{data.investments.length ? [...data.investments].sort((a, b) => ((b.currentValue - b.invested) / b.invested) - ((a.currentValue - a.invested) / a.invested))[0].name : '—'}</strong></div></div>
            <div className="portfolio-orb"><Landmark size={42} strokeWidth={1.2} /></div>
          </section>

          <section className="panel holdings-panel">
            <SectionHeading title="Your holdings" subtitle="Manually tracked, always under your control" action={<span className="manual-badge"><ShieldCheck size={14} />Manual values</span>} />
            {data.investments.length === 0 ? (
              <EmptyState title="Start your portfolio" description="Add an investment to see its value and performance here." icon={TrendingUp} action={<button className="button primary" onClick={() => onOpenModal({ type: 'investment', date: `${year}-01-01` })}><Plus size={16} />Add investment</button>} />
            ) : (
              <div className="holdings-table">
                <div className="holdings-header"><span>INVESTMENT</span><span>INVESTED</span><span>CURRENT VALUE</span><span>RETURN</span><span /></div>
                {data.investments.map((investment) => {
                  const gain = investment.currentValue - investment.invested;
                  const rate = investment.invested ? (gain / investment.invested) * 100 : 0;
                  return (
                    <div className="holding-row" key={investment.id}>
                      <div className="holding-name"><span><Landmark size={18} /></span><div><strong>{investment.name}</strong><small>{capitalize(investment.type)} · Since {formatShortDate(investment.date)}</small></div></div>
                      <strong>{formatCurrency(investment.invested, currency)}</strong>
                      <strong>{formatCurrency(investment.currentValue, currency)}</strong>
                      <div className={gain >= 0 ? 'return-value positive' : 'return-value negative'}><strong>{gain >= 0 ? '+' : '−'}{formatCurrency(Math.abs(gain), currency)}</strong><span>{rate >= 0 ? '+' : ''}{rate.toFixed(2)}%</span></div>
                      <div className="card-actions"><button onClick={() => onOpenModal({ type: 'investment', item: investment })} aria-label={`Edit ${investment.name}`}><Pencil size={14} /></button><button className="danger-hover" onClick={() => deleteInvestment(investment)} aria-label={`Delete ${investment.name}`}><Trash2 size={14} /></button></div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
          <p className="finance-disclaimer"><ShieldCheck size={14} />Planner figures are for personal tracking only, not financial advice. Values do not sync with market providers.</p>
        </>
      )}
    </div>
  );
}
