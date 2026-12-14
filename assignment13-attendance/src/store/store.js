import { configureStore } from '@reduxjs/toolkit';
import studentsReducer, { INITIAL_STUDENTS_STATE } from './studentsSlice';
import subjectsReducer, { INITIAL_SUBJECTS_STATE } from './subjectsSlice';
import attendanceReducer, { INITIAL_ATTENDANCE_STATE } from './attendanceSlice';
import filtersReducer, { DEFAULT_FILTERS_STATE } from './filtersSlice';
import telemetryReducer from './telemetrySlice';
import {
  createAttendanceLoggerMiddleware,
  attendancePersistenceMiddleware
} from './middleware';
import { STORAGE_KEYS, loadPersistedData } from './persistence';

export const buildPreloadedAttendanceState = () => {
  const savedStudents = loadPersistedData(STORAGE_KEYS.STUDENTS, null);
  const savedSubjects = loadPersistedData(STORAGE_KEYS.SUBJECTS, null);
  const savedAttendance = loadPersistedData(STORAGE_KEYS.ATTENDANCE, null);
  const savedFilters = loadPersistedData(STORAGE_KEYS.FILTERS, null);

  return {
    students: {
      ...INITIAL_STUDENTS_STATE,
      list: Array.isArray(savedStudents) ? savedStudents : []
    },
    subjects: {
      ...INITIAL_SUBJECTS_STATE,
      list: Array.isArray(savedSubjects) ? savedSubjects : []
    },
    attendance: {
      ...INITIAL_ATTENDANCE_STATE,
      records: Array.isArray(savedAttendance) ? savedAttendance : []
    },
    filters: savedFilters
      ? { ...DEFAULT_FILTERS_STATE, ...savedFilters }
      : DEFAULT_FILTERS_STATE
  };
};

export const createAttendanceStore = ({
  preloadedState,
  enableConsoleLogging = true
} = {}) => {
  return configureStore({
    reducer: {
      students: studentsReducer,
      subjects: subjectsReducer,
      attendance: attendanceReducer,
      filters: filtersReducer,
      telemetry: telemetryReducer
    },
    preloadedState,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(
        createAttendanceLoggerMiddleware({ enableConsole: enableConsoleLogging }),
        attendancePersistenceMiddleware
      )
  });
};

export const store = createAttendanceStore({
  preloadedState: buildPreloadedAttendanceState(),
  enableConsoleLogging: true
});
