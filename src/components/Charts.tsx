import { MONTHS_SHORT } from '../lib/dates';
import { capitalize, formatCurrency } from '../lib/utils';

const categoryColors = ['#79c9a5', '#82aaff', '#b69cf6', '#e6b86a', '#e78b91', '#72b7e8', '#8c94a3'];

export function SpendingChart({ values, currency, compact = false }: { values: number[]; currency: string; compact?: boolean }) {
  const max = Math.max(...values, 1);
  return (
    <figure className={`spending-chart ${compact ? 'compact' : ''}`} aria-label="Monthly spending chart">
      <div className="chart-grid-lines" aria-hidden="true"><span /><span /><span /><span /></div>
      <div className="chart-columns">
        {values.map((value, index) => (
          <div className="chart-column" key={MONTHS_SHORT[index]} title={`${MONTHS_SHORT[index]}: ${formatCurrency(value, currency)}`}>
            <div className="chart-bar-area">
              <div
                className={`chart-bar ${value > 0 ? 'has-value' : ''}`}
                style={{ height: value ? `${Math.max(4, (value / max) * 100)}%` : '0%' }}
              >
                {!compact && value > 0 && <span className="chart-tooltip">{formatCurrency(value, currency, true)}</span>}
              </div>
            </div>
            <figcaption>{MONTHS_SHORT[index]}</figcaption>
          </div>
        ))}
      </div>
    </figure>
  );
}

export function CategoryBreakdown({ data, currency }: { data: Array<{ category: string; value: number }>; currency: string }) {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  let cursor = 0;
  const gradient = total
    ? data.map((item, index) => {
      const start = cursor;
      cursor += (item.value / total) * 100;
      return `${categoryColors[index % categoryColors.length]} ${start}% ${cursor}%`;
    }).join(', ')
    : '#252b35 0% 100%';

  return (
    <div className="category-breakdown">
      <div className="donut" style={{ background: `conic-gradient(${gradient})` }}>
        <div className="donut-center"><span>Total</span><strong>{formatCurrency(total, currency, true)}</strong></div>
      </div>
      <div className="category-legend">
        {data.length === 0 && <p className="muted">No expenses for this period.</p>}
        {data.slice(0, 6).map((item, index) => (
          <div className="legend-row" key={item.category}>
            <span className="legend-name"><i style={{ backgroundColor: categoryColors[index % categoryColors.length] }} />{capitalize(item.category)}</span>
            <strong>{formatCurrency(item.value, currency, true)}</strong>
            <span>{Math.round((item.value / total) * 100)}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}
