import { describe, it, expect, vi, afterEach } from 'vitest';
import { createAttendanceStore } from '../store';
import {
  addStudent,
  editStudent,
  removeStudent,
  fetchStudentsAsync
} from '../studentsSlice';
import { addSubject } from '../subjectsSlice';
import {
  addAttendanceEntry,
  markOrUpdateAttendance,
  saveAttendanceBatchAsync
} from '../attendanceSlice';
import {
  setStudentSearch,
  setStudentDepartment,
  setAttendanceThreshold,
  setReportFilters
} from '../filtersSlice';
import {
  selectFilteredStudents,
  selectStudentAttendanceSummaries,
  selectBelowThresholdStudents,
  selectSubjectAttendanceSummaries,
  selectDailyReportRows,
  selectMonthlyReportRows,
  selectDashboardKpis
} from '../selectors';

describe('Assignment 13 Redux Toolkit Student Attendance Store, Selectors & Thunks', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('adds, edits, searches, filters, and deletes student records across slices', () => {
    const store = createAttendanceStore({ enableConsoleLogging: false });

    store.dispatch(
      addStudent({
        studentId: 'TIU-001',
        name: 'Biswajit Dey',
        department: 'BCA',
        semester: 'Semester 7',
        section: 'Section A',
        email: 'biswajit@tiu.edu'
      })
    );
    store.dispatch(
      addStudent({
        studentId: 'TIU-002',
        name: 'Arjun Sen',
        department: 'B.Tech CSE',
        semester: 'Semester 5',
        section: 'Section B',
        email: 'arjun@tiu.edu'
      })
    );

    expect(store.getState().students.list).toHaveLength(2);

    // Search by ID or Name
    store.dispatch(setStudentSearch('Biswajit'));
    expect(selectFilteredStudents(store.getState())).toHaveLength(1);

    store.dispatch(setStudentSearch(''));
    store.dispatch(setStudentDepartment('B.Tech CSE'));
    expect(selectFilteredStudents(store.getState())[0].studentId).toBe('TIU-002');

    // Edit student
    store.dispatch(
      editStudent({
        studentId: 'TIU-001',
        name: 'Biswajit Dey',
        department: 'BCA',
        semester: 'Semester 8',
        section: 'Section A',
        email: 'biswajit.dey@tiu.edu'
      })
    );
    expect(
      store.getState().students.list.find((s) => s.studentId === 'TIU-001')
        ?.semester
    ).toBe('Semester 8');

    // Delete student
    store.dispatch(removeStudent('TIU-002'));
    expect(store.getState().students.list).toHaveLength(1);
  });

  it('prevents duplicate attendance entries for the same student, subject, and date while allowing updates', () => {
    const store = createAttendanceStore({ enableConsoleLogging: false });

    store.dispatch(
      addStudent({
        studentId: 'TIU-010',
        name: 'Riya Roy',
        department: 'BCA',
        semester: 'Semester 7',
        section: 'Section A',
        email: 'riya@tiu.edu'
      })
    );
    store.dispatch(
      addSubject({
        code: 'BCA701',
        name: 'React & Redux Engineering',
        department: 'BCA',
        semester: 'Semester 7'
      })
    );

    // First entry succeeds
    store.dispatch(
      addAttendanceEntry({
        studentId: 'TIU-010',
        subjectCode: 'BCA701',
        date: '2026-12-14',
        semester: 'Semester 7',
        section: 'Section A',
        status: 'P'
      })
    );
    expect(store.getState().attendance.records).toHaveLength(1);

    // Duplicate add for same (studentId, subjectCode, date) is strictly blocked
    store.dispatch(
      addAttendanceEntry({
        studentId: 'TIU-010',
        subjectCode: 'BCA701',
        date: '2026-12-14',
        semester: 'Semester 7',
        section: 'Section A',
        status: 'A'
      })
    );
    expect(store.getState().attendance.records).toHaveLength(1);
    expect(store.getState().attendance.records[0].status).toBe('P');
    expect(store.getState().attendance.duplicateNotice).toContain('Duplicate');

    // markOrUpdateAttendance updates in-place without adding a duplicate entry
    store.dispatch(
      markOrUpdateAttendance({
        studentId: 'TIU-010',
        subjectCode: 'BCA701',
        date: '2026-12-14',
        semester: 'Semester 7',
        section: 'Section A',
        status: 'PL'
      })
    );
    expect(store.getState().attendance.records).toHaveLength(1);
    expect(store.getState().attendance.records[0].status).toBe('PL');
  });

  it('calculates attendance percentages across P, A, L, PL, E and identifies students below configurable 45% threshold', () => {
    const store = createAttendanceStore({ enableConsoleLogging: false });

    store.dispatch(
      addStudent({
        studentId: 'S1',
        name: 'High Attendance Student',
        department: 'BCA',
        semester: 'Semester 7',
        section: 'Section A',
        email: 's1@tiu.edu'
      })
    );
    store.dispatch(
      addStudent({
        studentId: 'S2',
        name: 'Shortage Student',
        department: 'BCA',
        semester: 'Semester 7',
        section: 'Section A',
        email: 's2@tiu.edu'
      })
    );
    store.dispatch(
      addSubject({
        code: 'SUB1',
        name: 'Web Systems',
        department: 'BCA',
        semester: 'Semester 7'
      })
    );

    // S1: P, PL, E, L -> 4/4 attended (100%)
    ['P', 'PL', 'E', 'L'].forEach((status, i) => {
      store.dispatch(
        markOrUpdateAttendance({
          studentId: 'S1',
          subjectCode: 'SUB1',
          date: `2026-11-0${i + 1}`,
          semester: 'Semester 7',
          section: 'Section A',
          status
        })
      );
    });

    // S2: P, A, A, A -> 1/4 attended (25% < 45% threshold)
    ['P', 'A', 'A', 'A'].forEach((status, i) => {
      store.dispatch(
        markOrUpdateAttendance({
          studentId: 'S2',
          subjectCode: 'SUB1',
          date: `2026-11-0${i + 1}`,
          semester: 'Semester 7',
          section: 'Section A',
          status
        })
      );
    });

    const summaries = selectStudentAttendanceSummaries(store.getState());
    const s1 = summaries.find((s) => s.studentId === 'S1');
    const s2 = summaries.find((s) => s.studentId === 'S2');

    expect(s1.percentage).toBe(100);
    expect(s2.percentage).toBe(25);

    const below45 = selectBelowThresholdStudents(store.getState());
    expect(below45).toHaveLength(1);
    expect(below45[0].studentId).toBe('S2');

    // Adjust configurable threshold to 20%
    store.dispatch(setAttendanceThreshold(20));
    expect(selectBelowThresholdStudents(store.getState())).toHaveLength(0);

    // Verify KPIs, subject summary, daily & monthly reports
    const kpis = selectDashboardKpis(store.getState());
    expect(kpis.totalStudents).toBe(2);

    const subjectStats = selectSubjectAttendanceSummaries(store.getState());
    expect(subjectStats[0].totalSessions).toBe(8);
    expect(subjectStats[0].percentage).toBe(62.5);

    store.dispatch(
      setReportFilters({
        reportStartDate: '2026-11-01',
        reportEndDate: '2026-11-02'
      })
    );
    expect(selectDailyReportRows(store.getState())).toHaveLength(2);
    expect(selectMonthlyReportRows(store.getState())).toHaveLength(2);
  });

  it('handles createAsyncThunk API lifecycles and custom logging middleware', async () => {
    const store = createAttendanceStore({ enableConsoleLogging: false });

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => [
        {
          id: 'API-1',
          studentId: 'API-1',
          name: 'Fetched Student',
          department: 'BCA',
          semester: 'Semester 7',
          section: 'Section A',
          email: 'api1@tiu.edu'
        }
      ]
    });

    const fetchPromise = store.dispatch(fetchStudentsAsync());
    expect(store.getState().students.status).toBe('loading');
    await fetchPromise;
    expect(store.getState().students.status).toBe('succeeded');
    expect(store.getState().students.list).toHaveLength(1);

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        id: 'API-1__BCA701__2026-12-14',
        studentId: 'API-1',
        subjectCode: 'BCA701',
        date: '2026-12-14',
        semester: 'Semester 7',
        section: 'Section A',
        status: 'P'
      })
    });

    await store.dispatch(
      saveAttendanceBatchAsync([
        {
          studentId: 'API-1',
          subjectCode: 'BCA701',
          date: '2026-12-14',
          semester: 'Semester 7',
          section: 'Section A',
          status: 'P'
        }
      ])
    );

    expect(store.getState().attendance.saveStatus).toBe('succeeded');
    expect(store.getState().attendance.records).toHaveLength(1);
    expect(store.getState().telemetry.logs.length).toBeGreaterThan(0);
  });
});
