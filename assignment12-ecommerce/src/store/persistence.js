export const STORAGE_KEYS = {
  CART: 'novamart_rtk_cart_v1',
  PREFS: 'novamart_rtk_prefs_v1',
  AUTH: 'novamart_rtk_auth_v1',
  ORDERS: 'novamart_rtk_orders_v1'
};

const hasLocalStorage = () => {
  try {
    return typeof window !== 'undefined' && Boolean(window.localStorage);
  } catch {
    return false;
  }
};

export const loadPersistedSlice = (key, fallbackValue) => {
  if (!hasLocalStorage()) return fallbackValue;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallbackValue;
    return JSON.parse(raw);
  } catch {
    return fallbackValue;
  }
};

export const savePersistedSlice = (key, value) => {
  if (!hasLocalStorage()) return;
  try {
    if (value === null || value === undefined) {
      window.localStorage.removeItem(key);
    } else {
      window.localStorage.setItem(key, JSON.stringify(value));
    }
  } catch {
    // Ignore quota errors
  }
};
