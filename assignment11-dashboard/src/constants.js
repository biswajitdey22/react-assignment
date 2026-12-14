export const ORDERS_STORAGE_KEY = 'orderpulse_oms_orders_v1';

// Zero fake data: starts clean and empty, persisting real orders recorded by the user
export const INITIAL_ORDERS = [];

export const ORDER_CATEGORIES = [
  'Electronics',
  'Apparel & Fashion',
  'Home & Kitchen',
  'Books & Stationery',
  'Sports & Fitness',
  'Health & Personal Care',
  'Software & Accessories'
];

export const ORDER_STATUSES = ['Completed', 'Processing', 'Pending', 'Cancelled'];

export const STATUS_CONFIG = {
  Completed: {
    label: 'Completed',
    color: '#10b981',
    bgColor: 'rgba(16, 185, 129, 0.14)',
    borderColor: 'rgba(16, 185, 129, 0.35)'
  },
  Processing: {
    label: 'Processing',
    color: '#38bdf8',
    bgColor: 'rgba(56, 189, 248, 0.14)',
    borderColor: 'rgba(56, 189, 248, 0.35)'
  },
  Pending: {
    label: 'Pending',
    color: '#f59e0b',
    bgColor: 'rgba(245, 158, 11, 0.14)',
    borderColor: 'rgba(245, 158, 11, 0.35)'
  },
  Cancelled: {
    label: 'Cancelled',
    color: '#f43f5e',
    bgColor: 'rgba(244, 63, 94, 0.14)',
    borderColor: 'rgba(244, 63, 94, 0.35)'
  }
};

const inrFormat = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2
});

export const formatInr = (value) => {
  const num = Number(value);
  if (Number.isNaN(num)) return '₹0.00';
  return inrFormat.format(num);
};
