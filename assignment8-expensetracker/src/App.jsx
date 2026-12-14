import React, { useState, useEffect, useMemo } from 'react';
import { INITIAL_TRANSACTIONS, STORAGE_KEY } from './constants';
import { exportTransactionsToCsv } from './utils/csvExport';
import MonthlySummary from './components/MonthlySummary';
import TransactionForm from './components/TransactionForm';
import FilterToolbar from './components/FilterToolbar';
import TransactionList from './components/TransactionList';
import AnalyticsCharts from './components/AnalyticsCharts';

const App = () => {
  const [transactions, setTransactions] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return INITIAL_TRANSACTIONS;
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed : INITIAL_TRANSACTIONS;
    } catch {
      return INITIAL_TRANSACTIONS;
    }
  });

  const [selectedMonth, setSelectedMonth] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedType, setSelectedType] = useState('ALL');
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
    } catch (err) {
      console.error('Failed to persist transactions to localStorage:', err);
    }
  }, [transactions]);

  const showToast = (message, variant = 'info') => {
    setToast({ message, variant });
    setTimeout(() => {
      setToast((prev) => (prev && prev.message === message ? null : prev));
    }, 3200);
  };

  // Distinct YYYY-MM months derived from recorded transactions
  const availableMonths = useMemo(() => {
    const months = new Set();
    transactions.forEach((tx) => {
      if (tx.date && tx.date.length >= 7) {
        months.add(tx.date.slice(0, 7));
      }
    });
    return Array.from(months).sort((a, b) => b.localeCompare(a));
  }, [transactions]);

  // Filtered transactions sorted newest date first
  const filteredTransactions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return transactions
      .filter((tx) => {
        const matchesMonth =
          selectedMonth === 'ALL' || (tx.date && tx.date.startsWith(selectedMonth));
        const matchesCategory =
          selectedCategory === 'ALL' || tx.category === selectedCategory;
        const matchesType = selectedType === 'ALL' || tx.type === selectedType;
        const matchesQuery =
          !query ||
          tx.title.toLowerCase().includes(query) ||
          tx.category.toLowerCase().includes(query) ||
          (tx.notes && tx.notes.toLowerCase().includes(query)) ||
          (tx.paymentMethod && tx.paymentMethod.toLowerCase().includes(query));

        return matchesMonth && matchesCategory && matchesType && matchesQuery;
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [transactions, selectedMonth, selectedCategory, selectedType, searchQuery]);

  const handleSaveTransaction = (txPayload, isEdit) => {
    if (isEdit) {
      setTransactions((prev) =>
        prev.map((item) => (item.id === txPayload.id ? txPayload : item))
      );
      setEditingTransaction(null);
      showToast(`Updated "${txPayload.title}"`, 'info');
    } else {
      setTransactions((prev) => [txPayload, ...prev]);
      showToast(
        `Added ${txPayload.type === 'income' ? 'income' : 'expense'}: "${txPayload.title}"`,
        'success'
      );
    }
  };

  const handleDeleteTransaction = (id, title) => {
    if (!window.confirm(`Delete transaction "${title}"?`)) return;
    setTransactions((prev) => prev.filter((item) => item.id !== id));
    if (editingTransaction && editingTransaction.id === id) {
      setEditingTransaction(null);
    }
    showToast(`Deleted "${title}"`, 'danger');
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('ALL');
    setSelectedType('ALL');
    setSelectedMonth('ALL');
  };

  const handleExportCsv = () => {
    const exported = exportTransactionsToCsv(filteredTransactions);
    if (exported) {
      showToast(
        `Exported ${filteredTransactions.length} transaction(s) to CSV`,
        'success'
      );
    }
  };

  return (
    <div className="et-app">
      {toast && (
        <aside className={`et-toast ${toast.variant}`} role="status">
          {toast.message}
        </aside>
      )}

      <header className="et-navbar">
        <div className="et-navbar-inner">
          <div className="et-brand">
            <span className="et-brand-logo">FinPulse</span>
            <span className="et-brand-tag">Assignment 8 • Expense Tracker SPA</span>
          </div>
          <div className="et-nav-meta">
            <span className="et-persistence-pill">
              localStorage Active • {transactions.length} total record(s)
            </span>
          </div>
        </div>
      </header>

      <main className="et-container">
        {/* Monthly Summary KPIs & Month Selector */}
        <MonthlySummary
          transactions={transactions}
          selectedMonth={selectedMonth}
          availableMonths={availableMonths}
          onMonthChange={setSelectedMonth}
        />

        {/* Workspace Grid: Controlled Form + Filtered Ledger */}
        <section className="et-workspace-grid">
          <TransactionForm
            onSaveTransaction={handleSaveTransaction}
            editingTransaction={editingTransaction}
            onCancelEdit={() => setEditingTransaction(null)}
          />

          <div className="et-panel et-ledger-panel">
            <div className="et-panel-header">
              <div>
                <h3 className="et-panel-title">Transactions Ledger</h3>
                <p className="et-ledger-count">
                  Showing {filteredTransactions.length} of {transactions.length} recorded
                  entries
                </p>
              </div>
            </div>

            <FilterToolbar
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              selectedCategory={selectedCategory}
              onCategoryChange={setSelectedCategory}
              selectedType={selectedType}
              onTypeChange={setSelectedType}
              onResetFilters={handleResetFilters}
              onExportCsv={handleExportCsv}
              hasTransactions={filteredTransactions.length > 0}
            />

            <TransactionList
              transactions={filteredTransactions}
              totalCount={transactions.length}
              onEdit={setEditingTransaction}
              onDelete={handleDeleteTransaction}
            />
          </div>
        </section>

        {/* Visual Analytics: Pie, Bar, and Line Charts */}
        <AnalyticsCharts transactions={filteredTransactions} />
      </main>

      <footer className="et-footer">
        <div className="et-footer-inner">
          <span>FinPulse Expense Tracker • Forms, Controlled Components & Recharts</span>
          <span>Persisted Locally • CSV Ready</span>
        </div>
      </footer>
    </div>
  );
};

export default App;
