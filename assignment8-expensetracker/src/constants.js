export const STORAGE_KEY = 'finpulse_transactions_v1';

export const INITIAL_TRANSACTIONS = [];

export const EXPENSE_CATEGORIES = [
  'Food & Dining',
  'Groceries',
  'Transport & Fuel',
  'Rent & Housing',
  'Utilities & Bills',
  'Education & Books',
  'Healthcare',
  'Shopping',
  'Entertainment',
  'Subscriptions',
  'Other Expense'
];

export const INCOME_CATEGORIES = [
  'Salary',
  'Freelance',
  'Scholarship / Stipend',
  'Investments & Dividends',
  'Business',
  'Gift / Refund',
  'Other Income'
];

export const ALL_CATEGORIES = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];

export const PAYMENT_METHODS = [
  'UPI',
  'Debit Card',
  'Credit Card',
  'Net Banking',
  'Cash',
  'Bank Transfer'
];

export const CHART_COLORS = [
  '#38bdf8',
  '#818cf8',
  '#34d399',
  '#fbbf24',
  '#fb7185',
  '#a78bfa',
  '#2dd4bf',
  '#f97316',
  '#f472b6',
  '#60a5fa',
  '#a3e635'
];
