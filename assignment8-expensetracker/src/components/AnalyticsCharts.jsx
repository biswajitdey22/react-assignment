import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  LineChart,
  Line
} from 'recharts';
import { CHART_COLORS } from '../constants';
import { formatCurrency, formatMonthLabel } from '../utils/csvExport';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="et-chart-tooltip">
      {label && <div className="et-tooltip-title">{label}</div>}
      {payload.map((entry, idx) => (
        <div key={idx} className="et-tooltip-row">
          <span
            className="et-tooltip-dot"
            style={{ backgroundColor: entry.color || entry.payload?.fill || '#38bdf8' }}
          />
          <span>{entry.name}:</span>
          <strong>{formatCurrency(entry.value)}</strong>
        </div>
      ))}
    </div>
  );
};

const AnalyticsCharts = ({ transactions }) => {
  // 1. Pie Chart: Expenses by Category
  const expensesByCategory = useMemo(() => {
    const totals = {};
    transactions
      .filter((tx) => tx.type === 'expense')
      .forEach((tx) => {
        totals[tx.category] = (totals[tx.category] || 0) + Number(tx.amount || 0);
      });

    return Object.entries(totals)
      .map(([name, value]) => ({ name, value: Number(value.toFixed(2)) }))
      .sort((a, b) => b.value - a.value);
  }, [transactions]);

  // 2. Bar Chart: Income vs Expense (grouped by YYYY-MM)
  const incomeVsExpenseByMonth = useMemo(() => {
    const monthlyMap = {};
    transactions.forEach((tx) => {
      const monthKey = tx.date ? tx.date.slice(0, 7) : 'Unknown';
      if (!monthlyMap[monthKey]) {
        monthlyMap[monthKey] = {
          monthKey,
          monthLabel: formatMonthLabel(monthKey),
          Income: 0,
          Expense: 0
        };
      }
      if (tx.type === 'income') {
        monthlyMap[monthKey].Income += Number(tx.amount || 0);
      } else {
        monthlyMap[monthKey].Expense += Number(tx.amount || 0);
      }
    });

    return Object.values(monthlyMap)
      .sort((a, b) => a.monthKey.localeCompare(b.monthKey))
      .map((item) => ({
        ...item,
        Income: Number(item.Income.toFixed(2)),
        Expense: Number(item.Expense.toFixed(2))
      }));
  }, [transactions]);

  // 3. Line Chart: Per Day Expenses Trend
  const dailyExpenseTrend = useMemo(() => {
    const dailyMap = {};
    transactions
      .filter((tx) => tx.type === 'expense')
      .forEach((tx) => {
        dailyMap[tx.date] = (dailyMap[tx.date] || 0) + Number(tx.amount || 0);
      });

    return Object.entries(dailyMap)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([date, amount]) => ({
        date,
        Expense: Number(amount.toFixed(2))
      }));
  }, [transactions]);

  return (
    <section className="et-charts-section">
      <div className="et-section-head-row">
        <div>
          <h2 className="et-section-title">Visual Analytics & Trends</h2>
          <p className="et-section-subtitle">
            Live charts computed directly from your filtered transactions
          </p>
        </div>
      </div>

      <div className="et-charts-grid">
        {/* Pie Chart: Expenses by Category */}
        <div className="et-panel et-chart-card">
          <div className="et-panel-header">
            <h3 className="et-panel-title">Expenses by Category</h3>
            <span className="et-panel-tag">Pie Chart</span>
          </div>

          {expensesByCategory.length === 0 ? (
            <div className="et-chart-empty">
              <p>No expense entries available for category breakdown.</p>
              <span>Record an expense to render the category pie chart.</span>
            </div>
          ) : (
            <div className="et-chart-box">
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={expensesByCategory}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={56}
                    outerRadius={92}
                    paddingAngle={3}
                  >
                    {expensesByCategory.map((entry, idx) => (
                      <Cell
                        key={entry.name}
                        fill={CHART_COLORS[idx % CHART_COLORS.length]}
                        stroke="rgba(15, 23, 42, 0.8)"
                        strokeWidth={2}
                      />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ fontSize: '12px', color: '#cbd5e1' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Bar Chart: Income vs Expense */}
        <div className="et-panel et-chart-card">
          <div className="et-panel-header">
            <h3 className="et-panel-title">Income vs Expense</h3>
            <span className="et-panel-tag">Bar Chart</span>
          </div>

          {incomeVsExpenseByMonth.length === 0 ? (
            <div className="et-chart-empty">
              <p>No income or expense records to compare yet.</p>
              <span>Add income and expenses to visualize cashflow balance.</span>
            </div>
          ) : (
            <div className="et-chart-box">
              <ResponsiveContainer width="100%" height={280}>
                <BarChart
                  data={incomeVsExpenseByMonth}
                  margin={{ top: 10, right: 16, left: 0, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                  <XAxis
                    dataKey="monthLabel"
                    tick={{ fill: '#94a3b8', fontSize: 12 }}
                    axisLine={{ stroke: 'rgba(255,255,255,0.12)' }}
                  />
                  <YAxis
                    tick={{ fill: '#94a3b8', fontSize: 12 }}
                    axisLine={{ stroke: 'rgba(255,255,255,0.12)' }}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar dataKey="Income" fill="#10b981" radius={[6, 6, 0, 0]} maxBarSize={44} />
                  <Bar dataKey="Expense" fill="#f43f5e" radius={[6, 6, 0, 0]} maxBarSize={44} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Line Chart: Per Day Expenses Trend */}
        <div className="et-panel et-chart-card et-chart-wide">
          <div className="et-panel-header">
            <h3 className="et-panel-title">Per-Day Expenses Trend</h3>
            <span className="et-panel-tag">Line Chart</span>
          </div>

          {dailyExpenseTrend.length === 0 ? (
            <div className="et-chart-empty">
              <p>No daily expense timeline available yet.</p>
              <span>Add expenses across dates to track daily spending trends.</span>
            </div>
          ) : (
            <div className="et-chart-box">
              <ResponsiveContainer width="100%" height={280}>
                <LineChart
                  data={dailyExpenseTrend}
                  margin={{ top: 12, right: 24, left: 4, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                  <XAxis
                    dataKey="date"
                    tick={{ fill: '#94a3b8', fontSize: 12 }}
                    axisLine={{ stroke: 'rgba(255,255,255,0.12)' }}
                  />
                  <YAxis
                    tick={{ fill: '#94a3b8', fontSize: 12 }}
                    axisLine={{ stroke: 'rgba(255,255,255,0.12)' }}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Line
                    type="monotone"
                    dataKey="Expense"
                    name="Daily Expense"
                    stroke="#38bdf8"
                    strokeWidth={3}
                    dot={{ r: 5, fill: '#38bdf8', strokeWidth: 2, stroke: '#0f172a' }}
                    activeDot={{ r: 7 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default AnalyticsCharts;
