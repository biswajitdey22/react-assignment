import { configureStore } from '@reduxjs/toolkit';
import productsReducer from './productsSlice';
import preferencesReducer, { DEFAULT_PREFERENCES } from './preferencesSlice';
import cartReducer, { INITIAL_CART_STATE } from './cartSlice';
import authReducer, { INITIAL_AUTH_STATE } from './authSlice';
import ordersReducer, { INITIAL_ORDERS_STATE } from './ordersSlice';
import telemetryReducer from './telemetrySlice';
import {
  createActionAnalyticsMiddleware,
  persistenceMiddleware
} from './middleware';
import { STORAGE_KEYS, loadPersistedSlice } from './persistence';

export const buildPreloadedState = () => {
  const savedCart = loadPersistedSlice(STORAGE_KEYS.CART, null);
  const savedPrefs = loadPersistedSlice(STORAGE_KEYS.PREFS, null);
  const savedAuth = loadPersistedSlice(STORAGE_KEYS.AUTH, null);
  const savedOrders = loadPersistedSlice(STORAGE_KEYS.ORDERS, null);

  return {
    cart: savedCart
      ? {
          ...INITIAL_CART_STATE,
          items: Array.isArray(savedCart.items) ? savedCart.items : [],
          promoCode: savedCart.promoCode || null
        }
      : INITIAL_CART_STATE,
    preferences: savedPrefs
      ? { ...DEFAULT_PREFERENCES, ...savedPrefs }
      : DEFAULT_PREFERENCES,
    auth:
      savedAuth && savedAuth.user && savedAuth.token
        ? {
            ...INITIAL_AUTH_STATE,
            user: savedAuth.user,
            token: savedAuth.token,
            status: 'succeeded'
          }
        : INITIAL_AUTH_STATE,
    orders:
      savedOrders && Array.isArray(savedOrders.list)
        ? {
            ...INITIAL_ORDERS_STATE,
            list: savedOrders.list
          }
        : INITIAL_ORDERS_STATE
  };
};

export const createAppStore = ({
  preloadedState,
  enableConsoleLogging = true
} = {}) => {
  return configureStore({
    reducer: {
      products: productsReducer,
      preferences: preferencesReducer,
      cart: cartReducer,
      auth: authReducer,
      orders: ordersReducer,
      telemetry: telemetryReducer
    },
    preloadedState,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(
        createActionAnalyticsMiddleware({ enableConsole: enableConsoleLogging }),
        persistenceMiddleware
      )
  });
};

export const store = createAppStore({
  preloadedState: buildPreloadedState(),
  enableConsoleLogging: true
});
