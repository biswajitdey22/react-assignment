import React from 'react';
import { formatCurrency, formatMonthLabel } from '../utils/csvExport';

const MonthlySummary = ({
  transactions,
  selectedMonth,
  availableMonths,
  onMonthChange
}) => {
  const scopedTransactions =
    selectedMonth === 'ALL'
      ? transactions
      : transactions.filter((tx) => tx.date && tx.date.startsWith(selectedMonth));

  const totalIncome = scopedTransactions
    .filter((tx) => tx.type === 'income')
    .reduce((sum, tx) => sum + Number(tx.amount || 0), 0);

  const totalExpense = scopedTransactions
    .filter((tx) => tx.type === 'expense')
    .reduce((sum, tx) => sum + Number(tx.amount || 0), 0);

  const netBalance = totalIncome - totalExpense;
  const savingsRate =
    totalIncome > 0 ? Math.round(((totalIncome - totalExpense) / totalIncome) * 100) : 0;

  // Top spending category in the selected period
  const categoryTotals = scopedTransactions
    .filter((tx) => tx.type === 'expense')
    .reduce((acc, tx) => {
      acc[tx.category] = (acc[tx.category] || 0) + Number(tx.amount || 0);
      return acc;
    }, {});

  const topCategoryEntry = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1])[0];

  return (
    <section className="et-summary-section">
      <div className="et-summary-header">
        <div>
          <h2 className="et-section-title">Monthly Financial Summary</h2>
          <p className="et-section-subtitle">
            Showing overview for <strong>{formatMonthLabel(selectedMonth)}</strong> (
            {scopedTransactions.length}{' '}
            {scopedTransactions.length === 1 ? 'record' : 'records'})
          </p>
        </div>

        <div className="et-month-picker-wrap">
          <label htmlFor="summary-month-select" className="et-control-label">
            Summary Period
          </label>
          <select
            id="summary-month-select"
            className="et-select"
            value={selectedMonth}
            onChange={(e) => onMonthChange(e.target.value)}
          >
            <option value="ALL">All Recorded Months</option>
            {availableMonths.map((m) => (
              <option key={m} value={m}>
                {formatMonthLabel(m)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="et-kpi-grid">
        <div className="et-kpi-card balance">
          <div className="et-kpi-top">
            <span className="et-kpi-label">Net Balance</span>
            <span className="et-kpi-badge">Net</span>
          </div>
          <div className={`et-kpi-value ${netBalance < 0 ? 'negative' : 'positive'}`}>
            {formatCurrency(netBalance)}
          </div>
          <div className="et-kpi-foot">
            {totalIncome > 0
              ? `Savings rate: ${savingsRate}% of income`
              : 'Record income & expenses to track savings'}
          </div>
        </div>

        <div className="et-kpi-card income">
          <div className="et-kpi-top">
            <span className="et-kpi-label">Total Income</span>
            <span className="et-kpi-badge income-tag">+ Inflow</span>
          </div>
          <div className="et-kpi-value income-text">{formatCurrency(totalIncome)}</div>
          <div className="et-kpi-foot">
            {scopedTransactions.filter((t) => t.type === 'income').length} income entries
          </div>
        </div>

        <div className="et-kpi-card expense">
          <div className="et-kpi-top">
            <span className="et-kpi-label">Total Expenses</span>
            <span className="et-kpi-badge expense-tag">- Outflow</span>
          </div>
          <div className="et-kpi-value expense-text">{formatCurrency(totalExpense)}</div>
          <div className="et-kpi-foot">
            {scopedTransactions.filter((t) => t.type === 'expense').length} expense entries
          </div>
        </div>

        <div className="et-kpi-card insight">
          <div className="et-kpi-top">
            <span className="et-kpi-label">Top Expense Category</span>
            <span className="et-kpi-badge">Focus</span>
          </div>
          <div className="et-kpi-value top-cat-text">
            {topCategoryEntry ? topCategoryEntry[0] : 'No Expenses Yet'}
          </div>
          <div className="et-kpi-foot">
            {topCategoryEntry
              ? `${formatCurrency(topCategoryEntry[1])} spent in period`
              : 'Add an expense to analyze categories'}
          </div>
        </div>
      </div>
    </section>
  );
};

export default MonthlySummary;
