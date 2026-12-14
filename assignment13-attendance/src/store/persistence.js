export const STORAGE_KEYS = {
  STUDENTS: 'attendpulse_rtk_students_v1',
  SUBJECTS: 'attendpulse_rtk_subjects_v1',
  ATTENDANCE: 'attendpulse_rtk_attendance_v1',
  FILTERS: 'attendpulse_rtk_filters_v1'
};

const canUseStorage = () => {
  try {
    return typeof window !== 'undefined' && Boolean(window.localStorage);
  } catch {
    return false;
  }
};

export const loadPersistedData = (key, fallback) => {
  if (!canUseStorage()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
};

export const savePersistedData = (key, data) => {
  if (!canUseStorage()) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
};
