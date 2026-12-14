import { createSlice } from '@reduxjs/toolkit';
import { SEMESTERS, SECTIONS, getTodayIso } from '../constants';

export const DEFAULT_FILTERS_STATE = {
  // Student directory search & filters
  studentSearch: '',
  studentDepartment: 'ALL',
  studentSemester: 'ALL',
  studentSection: 'ALL',

  // Class Attendance Marking Selection
  classDate: getTodayIso(),
  classSubject: '',
  classSemester: SEMESTERS[0],
  classSection: SECTIONS[0],

  // Configurable Low-Attendance Threshold (default 45% per specification)
  attendanceThreshold: 45,

  // Report Filters
  reportMode: 'daily', // 'daily' | 'monthly' | 'detailed'
  reportStudentId: 'ALL',
  reportSubjectCode: 'ALL',
  reportSemester: 'ALL',
  reportStartDate: '',
  reportEndDate: ''
};

const filtersSlice = createSlice({
  name: 'filters',
  initialState: DEFAULT_FILTERS_STATE,
  reducers: {
    setStudentSearch: (state, action) => {
      state.studentSearch = action.payload;
    },
    setStudentDepartment: (state, action) => {
      state.studentDepartment = action.payload;
    },
    setStudentSemester: (state, action) => {
      state.studentSemester = action.payload;
    },
    setStudentSection: (state, action) => {
      state.studentSection = action.payload;
    },
    resetStudentFilters: (state) => {
      state.studentSearch = '';
      state.studentDepartment = 'ALL';
      state.studentSemester = 'ALL';
      state.studentSection = 'ALL';
    },
    setClassSessionSelection: (state, action) => {
      const { date, subject, semester, section } = action.payload;
      if (date !== undefined) state.classDate = date;
      if (subject !== undefined) state.classSubject = subject;
      if (semester !== undefined) state.classSemester = semester;
      if (section !== undefined) state.classSection = section;
    },
    setAttendanceThreshold: (state, action) => {
      const val = Number(action.payload);
      if (!Number.isNaN(val)) {
        state.attendanceThreshold = Math.min(100, Math.max(0, val));
      }
    },
    setReportFilters: (state, action) => {
      Object.assign(state, action.payload);
    },
    resetReportFilters: (state) => {
      state.reportStudentId = 'ALL';
      state.reportSubjectCode = 'ALL';
      state.reportSemester = 'ALL';
      state.reportStartDate = '';
      state.reportEndDate = '';
    }
  }
});

export const {
  setStudentSearch,
  setStudentDepartment,
  setStudentSemester,
  setStudentSection,
  resetStudentFilters,
  setClassSessionSelection,
  setAttendanceThreshold,
  setReportFilters,
  resetReportFilters
} = filtersSlice.actions;

export default filtersSlice.reducer;
