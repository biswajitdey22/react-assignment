import { createSelector } from '@reduxjs/toolkit';
import { ATTENDED_CODES } from '../constants';

const selectStudentsList = (state) => state.students.list;
const selectSubjectsList = (state) => state.subjects.list;
const selectAttendanceRecords = (state) => state.attendance.records;
const selectFilters = (state) => state.filters;

const computeStatsFromRecords = (records) => {
  let present = 0;
  let absent = 0;
  let late = 0;
  let placed = 0;
  let engaged = 0;
  let attendedCredits = 0;

  records.forEach((rec) => {
    if (rec.status === 'P') present += 1;
    else if (rec.status === 'A') absent += 1;
    else if (rec.status === 'L') late += 1;
    else if (rec.status === 'PL') placed += 1;
    else if (rec.status === 'E') engaged += 1;

    if (ATTENDED_CODES.has(rec.status)) {
      attendedCredits += 1;
    }
  });

  const totalSessions = records.length;
  const percentage =
    totalSessions > 0
      ? Number(((attendedCredits / totalSessions) * 100).toFixed(1))
      : 0;

  return {
    totalSessions,
    present,
    absent,
    late,
    placed,
    engaged,
    attendedCredits,
    percentage
  };
};

/**
 * Memoized Student Lookup Map
 */
export const selectStudentsMap = createSelector([selectStudentsList], (students) => {
  const map = {};
  students.forEach((s) => {
    map[s.studentId] = s;
  });
  return map;
});

/**
 * Memoized Subject Lookup Map
 */
export const selectSubjectsMap = createSelector([selectSubjectsList], (subjects) => {
  const map = {};
  subjects.forEach((sub) => {
    map[sub.code] = sub;
  });
  return map;
});

/**
 * Memoized Selector: Individual Student Attendance Summaries & Threshold Evaluation
 */
export const selectStudentAttendanceSummaries = createSelector(
  [selectStudentsList, selectAttendanceRecords, (state) => state.filters.attendanceThreshold],
  (students, records, threshold) => {
    const byStudent = {};
    records.forEach((rec) => {
      if (!byStudent[rec.studentId]) byStudent[rec.studentId] = [];
      byStudent[rec.studentId].push(rec);
    });

    return students.map((student) => {
      const studentRecords = byStudent[student.studentId] || [];
      const stats = computeStatsFromRecords(studentRecords);
      const isBelowThreshold =
        stats.totalSessions > 0 && stats.percentage < threshold;

      return {
        ...student,
        ...stats,
        isBelowThreshold
      };
    });
  }
);

/**
 * Memoized Selector: Filtered Students Directory (by ID/name search + dept/semester/section)
 */
export const selectFilteredStudents = createSelector(
  [selectStudentAttendanceSummaries, selectFilters],
  (studentSummaries, filters) => {
    const q = (filters.studentSearch || '').trim().toLowerCase();
    return studentSummaries.filter((student) => {
      const matchesDept =
        filters.studentDepartment === 'ALL' ||
        student.department === filters.studentDepartment;
      const matchesSem =
        filters.studentSemester === 'ALL' ||
        student.semester === filters.studentSemester;
      const matchesSec =
        filters.studentSection === 'ALL' ||
        student.section === filters.studentSection;
      const matchesSearch =
        !q ||
        student.studentId.toLowerCase().includes(q) ||
        student.name.toLowerCase().includes(q) ||
        (student.email && student.email.toLowerCase().includes(q));

      return matchesDept && matchesSem && matchesSec && matchesSearch;
    });
  }
);

/**
 * Memoized Selector: Students registered for the currently selected Class (Semester + Section)
 * along with any existing attendance record for (selectedSubject, selectedDate)
 */
export const selectClassRosterWithAttendance = createSelector(
  [selectStudentsList, selectSubjectsMap, selectAttendanceRecords, selectFilters],
  (students, subjectsMap, records, filters) => {
    const activeSubject = subjectsMap[filters.classSubject] || null;

    const registeredStudents = students.filter((student) => {
      const semMatch = student.semester === filters.classSemester;
      const secMatch = student.section === filters.classSection;
      const deptMatch =
        !activeSubject ||
        !activeSubject.department ||
        activeSubject.department === 'ALL' ||
        student.department === activeSubject.department;
      return semMatch && secMatch && deptMatch;
    });

    const sessionRecordMap = {};
    if (filters.classSubject && filters.classDate) {
      records.forEach((rec) => {
        if (
          rec.subjectCode === filters.classSubject &&
          rec.date === filters.classDate
        ) {
          sessionRecordMap[rec.studentId] = rec;
        }
      });
    }

    return registeredStudents.map((student) => ({
      ...student,
      existingRecord: sessionRecordMap[student.studentId] || null
    }));
  }
);

/**
 * Memoized Selector: Students falling below configurable threshold (e.g. 45%)
 */
export const selectBelowThresholdStudents = createSelector(
  [selectStudentAttendanceSummaries],
  (summaries) =>
    summaries
      .filter((s) => s.isBelowThreshold)
      .sort((a, b) => a.percentage - b.percentage)
);

/**
 * Memoized Selector: Top-level KPI Summary
 * Displays total students, present students, absent students, late students, PL/E, and shortage count
 */
export const selectDashboardKpis = createSelector(
  [
    selectStudentsList,
    selectAttendanceRecords,
    selectFilters,
    selectBelowThresholdStudents
  ],
  (students, records, filters, belowThreshold) => {
    // Also compute counts for the selected class date (plus overall totals)
    const activeDateRecords = filters.classDate
      ? records.filter((r) => r.date === filters.classDate)
      : records;

    const scopedRecords =
      activeDateRecords.length > 0 ? activeDateRecords : records;
    const stats = computeStatsFromRecords(scopedRecords);
    const overallStats = computeStatsFromRecords(records);

    return {
      totalStudents: students.length,
      totalRecords: records.length,
      scopeLabel:
        activeDateRecords.length > 0
          ? `On ${filters.classDate}`
          : 'All Recorded Sessions',
      presentCount: stats.present,
      absentCount: stats.absent,
      lateCount: stats.late,
      placedCount: stats.placed,
      engagedCount: stats.engaged,
      overallPercentage: overallStats.percentage,
      belowThresholdCount: belowThreshold.length
    };
  }
);

/**
 * Memoized Selector: Attendance Summaries by Subject
 */
export const selectSubjectAttendanceSummaries = createSelector(
  [selectSubjectsList, selectAttendanceRecords],
  (subjects, records) => {
    const bySubject = {};
    records.forEach((rec) => {
      if (!bySubject[rec.subjectCode]) bySubject[rec.subjectCode] = [];
      bySubject[rec.subjectCode].push(rec);
    });

    return subjects.map((subject) => {
      const subRecords = bySubject[subject.code] || [];
      const stats = computeStatsFromRecords(subRecords);
      return {
        ...subject,
        ...stats
      };
    });
  }
);

/**
 * Memoized Selector: Attendance Summaries by Date
 */
export const selectDateAttendanceSummaries = createSelector(
  [selectAttendanceRecords],
  (records) => {
    const byDate = {};
    records.forEach((rec) => {
      if (!byDate[rec.date]) byDate[rec.date] = [];
      byDate[rec.date].push(rec);
    });

    return Object.entries(byDate)
      .sort((a, b) => b[0].localeCompare(a[0]))
      .map(([date, list]) => ({
        date,
        ...computeStatsFromRecords(list)
      }));
  }
);

/**
 * Memoized Selector: Filtered Raw Attendance Records (by student, subject, semester, date range)
 */
export const selectFilteredReportRecords = createSelector(
  [selectAttendanceRecords, selectStudentsMap, selectSubjectsMap, selectFilters],
  (records, studentsMap, subjectsMap, filters) => {
    return records
      .filter((rec) => {
        const student = studentsMap[rec.studentId];
        const effectiveSemester = rec.semester || student?.semester || '';

        if (
          filters.reportStudentId !== 'ALL' &&
          rec.studentId !== filters.reportStudentId
        ) {
          return false;
        }
        if (
          filters.reportSubjectCode !== 'ALL' &&
          rec.subjectCode !== filters.reportSubjectCode
        ) {
          return false;
        }
        if (
          filters.reportSemester !== 'ALL' &&
          effectiveSemester !== filters.reportSemester
        ) {
          return false;
        }
        if (filters.reportStartDate && rec.date < filters.reportStartDate) {
          return false;
        }
        if (filters.reportEndDate && rec.date > filters.reportEndDate) {
          return false;
        }
        return true;
      })
      .map((rec) => {
        const student = studentsMap[rec.studentId];
        const subject = subjectsMap[rec.subjectCode];
        return {
          ...rec,
          studentName: student?.name || rec.studentId,
          department: student?.department || '—',
          semester: rec.semester || student?.semester || '—',
          section: rec.section || student?.section || '—',
          subjectName: subject?.name || rec.subjectCode
        };
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }
);

/**
 * Memoized Selector: Daily Aggregated Report Rows
 */
export const selectDailyReportRows = createSelector(
  [selectFilteredReportRecords],
  (filteredRecords) => {
    const groups = {};
    filteredRecords.forEach((rec) => {
      const key = `${rec.date}__${rec.subjectCode}__${rec.semester}`;
      if (!groups[key]) {
        groups[key] = {
          key,
          date: rec.date,
          subjectCode: rec.subjectCode,
          subjectName: rec.subjectName,
          semester: rec.semester,
          records: []
        };
      }
      groups[key].records.push(rec);
    });

    return Object.values(groups)
      .sort((a, b) => b.date.localeCompare(a.date))
      .map((grp) => ({
        key: grp.key,
        date: grp.date,
        subjectCode: grp.subjectCode,
        subjectName: grp.subjectName,
        semester: grp.semester,
        ...computeStatsFromRecords(grp.records)
      }));
  }
);

/**
 * Memoized Selector: Monthly Aggregated Report Rows (grouped by YYYY-MM + Student)
 */
export const selectMonthlyReportRows = createSelector(
  [selectFilteredReportRecords],
  (filteredRecords) => {
    const groups = {};
    filteredRecords.forEach((rec) => {
      const month = rec.date ? rec.date.slice(0, 7) : 'Unknown';
      const key = `${month}__${rec.studentId}`;
      if (!groups[key]) {
        groups[key] = {
          key,
          month,
          studentId: rec.studentId,
          studentName: rec.studentName,
          department: rec.department,
          semester: rec.semester,
          records: []
        };
      }
      groups[key].records.push(rec);
    });

    return Object.values(groups)
      .sort((a, b) => b.month.localeCompare(a.month))
      .map((grp) => ({
        key: grp.key,
        month: grp.month,
        studentId: grp.studentId,
        studentName: grp.studentName,
        department: grp.department,
        semester: grp.semester,
        ...computeStatsFromRecords(grp.records)
      }));
  }
);
