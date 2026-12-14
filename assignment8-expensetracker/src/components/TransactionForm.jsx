import React, { useState, useEffect } from 'react';
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  PAYMENT_METHODS
} from '../constants';

const getTodayIso = () => new Date().toISOString().split('T')[0];

const TransactionForm = ({ onSaveTransaction, editingTransaction, onCancelEdit }) => {
  const [type, setType] = useState('expense');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [date, setDate] = useState(getTodayIso());
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHODS[0]);
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (editingTransaction) {
      setType(editingTransaction.type);
      setTitle(editingTransaction.title);
      setAmount(String(editingTransaction.amount));
      setCategory(editingTransaction.category);
      setDate(editingTransaction.date);
      setPaymentMethod(editingTransaction.paymentMethod || PAYMENT_METHODS[0]);
      setNotes(editingTransaction.notes || '');
      setFormError('');
    }
  }, [editingTransaction]);

  const handleTypeSwitch = (nextType) => {
    setType(nextType);
    const validCategories =
      nextType === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;
    if (!validCategories.includes(category)) {
      setCategory(validCategories[0]);
    }
  };

  const resetForm = () => {
    setType('expense');
    setTitle('');
    setAmount('');
    setCategory(EXPENSE_CATEGORIES[0]);
    setDate(getTodayIso());
    setPaymentMethod(PAYMENT_METHODS[0]);
    setNotes('');
    setFormError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    const numericAmount = parseFloat(amount);

    if (!trimmedTitle) {
      setFormError('Please enter a title or description.');
      return;
    }
    if (Number.isNaN(numericAmount) || numericAmount <= 0) {
      setFormError('Please enter a valid positive amount greater than zero.');
      return;
    }
    if (!date) {
      setFormError('Please choose a transaction date.');
      return;
    }

    const payload = {
      id: editingTransaction ? editingTransaction.id : `TX-${Date.now()}`,
      type,
      title: trimmedTitle,
      amount: Number(numericAmount.toFixed(2)),
      category,
      date,
      paymentMethod,
      notes: notes.trim(),
      createdAt: editingTransaction
        ? editingTransaction.createdAt
        : new Date().toISOString()
    };

    onSaveTransaction(payload, Boolean(editingTransaction));
    resetForm();
  };

  const activeCategoryOptions =
    type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  return (
    <aside className="et-panel et-form-panel">
      <div className="et-panel-header">
        <h3 className="et-panel-title">
          {editingTransaction ? 'Edit Transaction' : 'Record Transaction'}
        </h3>
        <span className="et-panel-tag">Controlled Form</span>
      </div>

      <div className="et-type-toggle" role="tablist" aria-label="Transaction Type">
        <button
          type="button"
          className={`et-type-btn expense ${type === 'expense' ? 'active' : ''}`}
          onClick={() => handleTypeSwitch('expense')}
        >
          Expense
        </button>
        <button
          type="button"
          className={`et-type-btn income ${type === 'income' ? 'active' : ''}`}
          onClick={() => handleTypeSwitch('income')}
        >
          Income
        </button>
      </div>

      {formError && <div className="et-form-error">{formError}</div>}

      <form onSubmit={handleSubmit} className="et-form" noValidate>
        <div className="et-field">
          <label htmlFor="tx-title" className="et-label">
            Title / Description *
          </label>
          <input
            id="tx-title"
            type="text"
            className="et-input"
            placeholder={
              type === 'expense'
                ? 'e.g., Electricity Bill, Metro Card Recharge'
                : 'e.g., Monthly Salary, Freelance Web Project'
            }
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={100}
            required
          />
        </div>

        <div className="et-field-row">
          <div className="et-field">
            <label htmlFor="tx-amount" className="et-label">
              Amount (₹) *
            </label>
            <input
              id="tx-amount"
              type="number"
              min="0.01"
              step="0.01"
              className="et-input"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </div>

          <div className="et-field">
            <label htmlFor="tx-date" className="et-label">
              Date *
            </label>
            <input
              id="tx-date"
              type="date"
              className="et-input"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="et-field-row">
          <div className="et-field">
            <label htmlFor="tx-category" className="et-label">
              Category
            </label>
            <select
              id="tx-category"
              className="et-select"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {activeCategoryOptions.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="et-field">
            <label htmlFor="tx-payment" className="et-label">
              Payment Mode
            </label>
            <select
              id="tx-payment"
              className="et-select"
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
            >
              {PAYMENT_METHODS.map((method) => (
                <option key={method} value={method}>
                  {method}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="et-field">
          <label htmlFor="tx-notes" className="et-label">
            Notes (Optional)
          </label>
          <textarea
            id="tx-notes"
            rows={2}
            className="et-textarea"
            placeholder="Optional receipt reference or details..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            maxLength={220}
          />
        </div>

        <div className="et-form-actions">
          <button
            type="submit"
            className={`et-submit-btn ${type === 'income' ? 'income-btn' : 'expense-btn'}`}
          >
            {editingTransaction
              ? 'Save Changes'
              : type === 'expense'
              ? '+ Add Expense'
              : '+ Add Income'}
          </button>

          {editingTransaction && (
            <button
              type="button"
              className="et-secondary-btn"
              onClick={() => {
                resetForm();
                onCancelEdit();
              }}
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </aside>
  );
};

export default TransactionForm;
