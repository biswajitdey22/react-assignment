export const API_BASE_URL =
  import.meta.env.VITE_ATTENDANCE_API_URL ||
  (import.meta.env.PROD ? '/api' : 'http://localhost:3002');

export const DEPARTMENTS = [
  'BCA',
  'MCA',
  'B.Tech CSE',
  'B.Tech IT',
  'B.Tech ECE',
  'B.Sc Computer Science',
  'BBA'
];

export const SEMESTERS = [
  'Semester 1',
  'Semester 2',
  'Semester 3',
  'Semester 4',
  'Semester 5',
  'Semester 6',
  'Semester 7',
  'Semester 8'
];

export const SECTIONS = ['Section A', 'Section B', 'Section C', 'Section D'];

export const ATTENDANCE_STATUSES = [
  {
    code: 'P',
    label: 'Present',
    shortLabel: 'Present (P)',
    countsAsAttended: true,
    color: '#10b981'
  },
  {
    code: 'A',
    label: 'Absent',
    shortLabel: 'Absent (A)',
    countsAsAttended: false,
    color: '#f43f5e'
  },
  {
    code: 'L',
    label: 'Late',
    shortLabel: 'Late (L)',
    countsAsAttended: true,
    color: '#f59e0b'
  },
  {
    code: 'PL',
    label: 'Internship Placed',
    shortLabel: 'Internship Placed (PL)',
    countsAsAttended: true,
    color: '#38bdf8'
  },
  {
    code: 'E',
    label: 'Official Engagement',
    shortLabel: 'Official Engagement (E)',
    countsAsAttended: true,
    color: '#a855f7'
  }
];

export const STATUS_MAP = ATTENDANCE_STATUSES.reduce((acc, item) => {
  acc[item.code] = item;
  return acc;
}, {});

export const ATTENDED_CODES = new Set(['P', 'L', 'PL', 'E']);

export const getTodayIso = () => new Date().toISOString().split('T')[0];
