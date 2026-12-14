const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2
});

export const formatCurrency = (amount) => {
  const num = Number(amount);
  if (Number.isNaN(num)) return '₹0.00';
  return inrFormatter.format(num);
};

export const formatMonthLabel = (yyyyMm) => {
  if (!yyyyMm || yyyyMm === 'ALL') return 'All Months';
  const [year, month] = yyyyMm.split('-');
  const date = new Date(Number(year), Number(month) - 1, 1);
  return date.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
};

const escapeCsvField = (value) => {
  if (value === null || value === undefined) return '';
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
};

export const exportTransactionsToCsv = (transactions, filenamePrefix = 'finpulse-transactions') => {
  if (!transactions || transactions.length === 0) return false;

  const headers = [
    'Transaction ID',
    'Date',
    'Type',
    'Title',
    'Category',
    'Amount (INR)',
    'Payment Method',
    'Notes'
  ];

  const rows = transactions.map((tx) => [
    escapeCsvField(tx.id),
    escapeCsvField(tx.date),
    escapeCsvField(tx.type === 'income' ? 'Income' : 'Expense'),
    escapeCsvField(tx.title),
    escapeCsvField(tx.category),
    escapeCsvField(Number(tx.amount).toFixed(2)),
    escapeCsvField(tx.paymentMethod || ''),
    escapeCsvField(tx.notes || '')
  ]);

  const csvContent = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const today = new Date().toISOString().split('T')[0];
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `${filenamePrefix}-${today}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  return true;
};
