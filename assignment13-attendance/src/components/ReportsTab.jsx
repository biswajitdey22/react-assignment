import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { SEMESTERS, STATUS_MAP } from '../constants';
import { setReportFilters, resetReportFilters } from '../store/filtersSlice';
import {
  selectDailyReportRows,
  selectMonthlyReportRows,
  selectFilteredReportRecords
} from '../store/selectors';
import { downloadCsvReport } from '../utils/csvExporter';

const ReportsTab = ({ onNotify }) => {
  const dispatch = useDispatch();
  const students = useSelector((state) => state.students.list);
  const subjects = useSelector((state) => state.subjects.list);
  const filters = useSelector((state) => state.filters);

  const dailyRows = useSelector(selectDailyReportRows);
  const monthlyRows = useSelector(selectMonthlyReportRows);
  const detailedRows = useSelector(selectFilteredReportRecords);

  const handleExportCsv = () => {
    if (filters.reportMode === 'daily') {
      const ok = downloadCsvReport({
        filenamePrefix: 'attendance-daily-report',
        headers: [
          'Date',
          'Subject Code',
          'Subject Name',
          'Semester',
          'Total Marked',
          'Present (P)',
          'Absent (A)',
          'Late (L)',
          'Internship Placed (PL)',
          'Official Engagement (E)',
          'Attendance %'
        ],
        rows: dailyRows.map((r) => [
          r.date,
          r.subjectCode,
          r.subjectName,
          r.semester,
          r.totalSessions,
          r.present,
          r.absent,
          r.late,
          r.placed,
          r.engaged,
          `${r.percentage}%`
        ])
      });
      if (ok) onNotify(`Exported ${dailyRows.length} daily report row(s) to CSV`);
    } else if (filters.reportMode === 'monthly') {
      const ok = downloadCsvReport({
        filenamePrefix: 'attendance-monthly-report',
        headers: [
          'Month',
          'Student ID',
          'Student Name',
          'Department',
          'Semester',
          'Total Sessions',
          'Present (P)',
          'Absent (A)',
          'Late (L)',
          'Internship Placed (PL)',
          'Official Engagement (E)',
          'Attendance %'
        ],
        rows: monthlyRows.map((r) => [
          r.month,
          r.studentId,
          r.studentName,
          r.department,
          r.semester,
          r.totalSessions,
          r.present,
          r.absent,
          r.late,
          r.placed,
          r.engaged,
          `${r.percentage}%`
        ])
      });
      if (ok) onNotify(`Exported ${monthlyRows.length} monthly report row(s) to CSV`);
    } else {
      const ok = downloadCsvReport({
        filenamePrefix: 'attendance-detailed-report',
        headers: [
          'Date',
          'Student ID',
          'Student Name',
          'Department',
          'Semester',
          'Section',
          'Subject Code',
          'Subject Name',
          'Status Code',
          'Status Description'
        ],
        rows: detailedRows.map((r) => [
          r.date,
          r.studentId,
          r.studentName,
          r.department,
          r.semester,
          r.section,
          r.subjectCode,
          r.subjectName,
          r.status,
          STATUS_MAP[r.status]?.label || r.status
        ])
      });
      if (ok) onNotify(`Exported ${detailedRows.length} detailed entry row(s) to CSV`);
    }
  };

  const activeRowCount =
    filters.reportMode === 'daily'
      ? dailyRows.length
      : filters.reportMode === 'monthly'
      ? monthlyRows.length
      : detailedRows.length;

  return (
    <section className="at-panel">
      <div className="at-panel-head">
        <div>
          <h3>Daily &amp; Monthly Attendance Reports</h3>
          <p className="at-subtext">
            Filter reports by student, subject, semester, and date range — export any
            view directly to CSV
          </p>
        </div>

        <div className="at-inline-btns">
          {['daily', 'monthly', 'detailed'].map((mode) => (
            <button
              key={mode}
              type="button"
              className={`at-btn ${
                filters.reportMode === mode ? 'primary' : 'secondary'
              }`}
              onClick={() => dispatch(setReportFilters({ reportMode: mode }))}
            >
              {mode === 'daily'
                ? 'Daily Report'
                : mode === 'monthly'
                ? 'Monthly Report'
                : 'Detailed Log'}
            </button>
          ))}

          <button
            type="button"
            className="at-btn export"
            disabled={activeRowCount === 0}
            onClick={handleExportCsv}
          >
            Export CSV ({activeRowCount})
          </button>
        </div>
      </div>

      {/* Report Multi-Dimension Filter Controls */}
      <div className="at-report-filters">
        <div className="at-field">
          <label htmlFor="rp-student">Student</label>
          <select
            id="rp-student"
            className="at-select"
            value={filters.reportStudentId}
            onChange={(e) =>
              dispatch(setReportFilters({ reportStudentId: e.target.value }))
            }
          >
            <option value="ALL">All Students</option>
            {students.map((s) => (
              <option key={s.studentId} value={s.studentId}>
                {s.studentId} — {s.name}
              </option>
            ))}
          </select>
        </div>

        <div className="at-field">
          <label htmlFor="rp-subject">Subject</label>
          <select
            id="rp-subject"
            className="at-select"
            value={filters.reportSubjectCode}
            onChange={(e) =>
              dispatch(setReportFilters({ reportSubjectCode: e.target.value }))
            }
          >
            <option value="ALL">All Subjects</option>
            {subjects.map((sub) => (
              <option key={sub.code} value={sub.code}>
                {sub.code} — {sub.name}
              </option>
            ))}
          </select>
        </div>

        <div className="at-field">
          <label htmlFor="rp-sem">Semester</label>
          <select
            id="rp-sem"
            className="at-select"
            value={filters.reportSemester}
            onChange={(e) =>
              dispatch(setReportFilters({ reportSemester: e.target.value }))
            }
          >
            <option value="ALL">All Semesters</option>
            {SEMESTERS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div className="at-field">
          <label htmlFor="rp-start">From Date</label>
          <input
            id="rp-start"
            type="date"
            className="at-input"
            value={filters.reportStartDate}
            onChange={(e) =>
              dispatch(setReportFilters({ reportStartDate: e.target.value }))
            }
          />
        </div>

        <div className="at-field">
          <label htmlFor="rp-end">To Date</label>
          <input
            id="rp-end"
            type="date"
            className="at-input"
            value={filters.reportEndDate}
            onChange={(e) =>
              dispatch(setReportFilters({ reportEndDate: e.target.value }))
            }
          />
        </div>

        <div className="at-field align-end">
          <button
            type="button"
            className="at-btn secondary"
            onClick={() => dispatch(resetReportFilters())}
          >
            Reset Filters
          </button>
        </div>
      </div>

      {activeRowCount === 0 ? (
        <div className="at-empty">
          <h4>No attendance records match the current report filters</h4>
          <p>
            Record class attendance or broaden the Student, Subject, Semester, and Date
            Range filters above.
          </p>
        </div>
      ) : filters.reportMode === 'daily' ? (
        <div className="at-table-wrap">
          <table className="at-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Subject</th>
                <th>Semester</th>
                <th>Marked</th>
                <th>P</th>
                <th>A</th>
                <th>L</th>
                <th>PL</th>
                <th>E</th>
                <th>Attendance %</th>
              </tr>
            </thead>
            <tbody>
              {dailyRows.map((row) => (
                <tr key={row.key}>
                  <td className="mono">{row.date}</td>
                  <td>
                    <strong>{row.subjectCode}</strong> — {row.subjectName}
                  </td>
                  <td>{row.semester}</td>
                  <td>{row.totalSessions}</td>
                  <td className="emerald-text">{row.present}</td>
                  <td className="rose-text">{row.absent}</td>
                  <td className="amber-text">{row.late}</td>
                  <td>{row.placed}</td>
                  <td>{row.engaged}</td>
                  <td>
                    <span className="at-pill ok">{row.percentage}%</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : filters.reportMode === 'monthly' ? (
        <div className="at-table-wrap">
          <table className="at-table">
            <thead>
              <tr>
                <th>Month</th>
                <th>Student</th>
                <th>Dept / Sem</th>
                <th>Sessions</th>
                <th>P</th>
                <th>A</th>
                <th>L</th>
                <th>PL</th>
                <th>E</th>
                <th>Monthly %</th>
              </tr>
            </thead>
            <tbody>
              {monthlyRows.map((row) => (
                <tr key={row.key}>
                  <td className="mono">{row.month}</td>
                  <td>
                    <strong>{row.studentName}</strong>
                    <div className="at-dim">{row.studentId}</div>
                  </td>
                  <td>
                    {row.department} • {row.semester}
                  </td>
                  <td>{row.totalSessions}</td>
                  <td className="emerald-text">{row.present}</td>
                  <td className="rose-text">{row.absent}</td>
                  <td className="amber-text">{row.late}</td>
                  <td>{row.placed}</td>
                  <td>{row.engaged}</td>
                  <td>
                    <span className="at-pill ok">{row.percentage}%</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="at-table-wrap">
          <table className="at-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Student</th>
                <th>Class</th>
                <th>Subject</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {detailedRows.map((row) => (
                <tr key={row.id}>
                  <td className="mono">{row.date}</td>
                  <td>
                    <strong>{row.studentName}</strong> ({row.studentId})
                  </td>
                  <td>
                    {row.semester} • {row.section}
                  </td>
                  <td>
                    {row.subjectCode} — {row.subjectName}
                  </td>
                  <td>
                    <span className={`at-code-badge badge-${row.status}`}>
                      {STATUS_MAP[row.status]?.shortLabel || row.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};

export default ReportsTab;
