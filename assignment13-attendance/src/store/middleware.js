import { pushActionLog } from './telemetrySlice';
import { STORAGE_KEYS, savePersistedData } from './persistence';

export const createAttendanceLoggerMiddleware = ({ enableConsole = true } = {}) => {
  return (storeApi) => (next) => (action) => {
    if (!action || typeof action.type !== 'string') {
      return next(action);
    }
    if (action.type.startsWith('telemetry/')) {
      return next(action);
    }

    const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const result = next(action);
    const t1 = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const durationMs = Number((t1 - t0).toFixed(2));

    if (enableConsole && typeof console !== 'undefined' && console.groupCollapsed) {
      console.groupCollapsed(`[AttendPulse RTK] ${action.type} (${durationMs}ms)`);
      console.log('Dispatched Action:', action);
      console.log('Updated Store State:', storeApi.getState());
      console.groupEnd();
    }

    storeApi.dispatch(
      pushActionLog({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        type: action.type,
        timestamp: new Date().toLocaleTimeString(),
        durationMs
      })
    );

    return result;
  };
};

export const attendancePersistenceMiddleware = (storeApi) => (next) => (action) => {
  const result = next(action);
  if (!action || typeof action.type !== 'string') return result;

  const state = storeApi.getState();

  if (action.type.startsWith('students/')) {
    savePersistedData(STORAGE_KEYS.STUDENTS, state.students.list);
  }
  if (action.type.startsWith('subjects/')) {
    savePersistedData(STORAGE_KEYS.SUBJECTS, state.subjects.list);
  }
  if (
    action.type.startsWith('attendance/') ||
    action.type.startsWith('students/') ||
    action.type.startsWith('subjects/')
  ) {
    savePersistedData(STORAGE_KEYS.ATTENDANCE, state.attendance.records);
  }
  if (action.type.startsWith('filters/')) {
    savePersistedData(STORAGE_KEYS.FILTERS, state.filters);
  }

  return result;
};
