import { recordTelemetryEvent } from './telemetrySlice';
import { STORAGE_KEYS, savePersistedSlice } from './persistence';

/**
 * Custom Middleware 1: Action Logging & Performance Analytics Middleware
 * Logs dispatched actions, async lifecycle phases, and execution timing.
 */
export const createActionAnalyticsMiddleware = ({ enableConsole = true } = {}) => {
  return (storeApi) => (next) => (action) => {
    if (!action || typeof action.type !== 'string') {
      return next(action);
    }

    // Prevent infinite recursion on internal telemetry recording actions
    if (action.type.startsWith('telemetry/')) {
      return next(action);
    }

    const startTime =
      typeof performance !== 'undefined' ? performance.now() : Date.now();
    const result = next(action);
    const endTime =
      typeof performance !== 'undefined' ? performance.now() : Date.now();
    const durationMs = Number((endTime - startTime).toFixed(2));

    const eventEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type: action.type,
      timestamp: new Date().toLocaleTimeString(),
      durationMs,
      isAsync:
        action.type.endsWith('/pending') ||
        action.type.endsWith('/fulfilled') ||
        action.type.endsWith('/rejected')
    };

    if (enableConsole && typeof console !== 'undefined' && console.groupCollapsed) {
      console.groupCollapsed(
        `[RTK Analytics] ${action.type} (${durationMs}ms)`
      );
      console.log('Action:', action);
      console.log('Next State Snapshot:', storeApi.getState());
      console.groupEnd();
    }

    storeApi.dispatch(recordTelemetryEvent(eventEntry));
    return result;
  };
};

/**
 * Custom Middleware 2: State Persistence Middleware
 * Automatically preserves cart, selected preferences, auth session, and orders across refreshes.
 */
export const persistenceMiddleware = (storeApi) => (next) => (action) => {
  const result = next(action);
  if (!action || typeof action.type !== 'string') return result;

  const state = storeApi.getState();

  if (action.type.startsWith('cart/')) {
    savePersistedSlice(STORAGE_KEYS.CART, {
      items: state.cart.items,
      promoCode: state.cart.promoCode,
      promoError: null
    });
  }

  if (action.type.startsWith('preferences/')) {
    savePersistedSlice(STORAGE_KEYS.PREFS, state.preferences);
  }

  if (action.type.startsWith('auth/')) {
    savePersistedSlice(STORAGE_KEYS.AUTH, {
      user: state.auth.user,
      token: state.auth.token
    });
  }

  if (action.type.startsWith('orders/')) {
    savePersistedSlice(STORAGE_KEYS.ORDERS, {
      list: state.orders.list
    });
  }

  return result;
};
