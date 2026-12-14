import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  ATTENDANCE_STATUSES,
  SEMESTERS,
  SECTIONS
} from '../constants';
import { setClassSessionSelection } from '../store/filtersSlice';
import { saveAttendanceBatchAsync } from '../store/attendanceSlice';
import { selectClassRosterWithAttendance } from '../store/selectors';

const AttendanceRegisterTab = ({ onNotify, onSwitchToDirectory }) => {
  const dispatch = useDispatch();
  const subjects = useSelector((state) => state.subjects.list);
  const filters = useSelector((state) => state.filters);
  const roster = useSelector(selectClassRosterWithAttendance);
  const { saveStatus, duplicateNotice } = useSelector((state) => state.attendance);

  // Local draft map: { [studentId]: statusCode }
  const [draftStatuses, setDraftStatuses] = useState({});

  // Auto-select first available subject if none chosen yet
  useEffect(() => {
    if (!filters.classSubject && subjects.length > 0) {
      dispatch(setClassSessionSelection({ subject: subjects[0].code }));
    }
  }, [filters.classSubject, subjects, dispatch]);

  // Hydrate draft statuses whenever selected date, subject, semester, section, or roster changes
  useEffect(() => {
    const nextDraft = {};
    roster.forEach((student) => {
      if (student.existingRecord) {
        nextDraft[student.studentId] = student.existingRecord.status;
      }
    });
    setDraftStatuses(nextDraft);
  }, [
    filters.classDate,
    filters.classSubject,
    filters.classSemester,
    filters.classSection,
    roster
  ]);

  const existingRecordedCount = roster.filter((s) => Boolean(s.existingRecord)).length;

  const handleMarkDraft = (studentId, code) => {
    setDraftStatuses((prev) => ({
      ...prev,
      [studentId]: code
    }));
  };

  const handleBulkSetAll = (code) => {
    const next = {};
    roster.forEach((student) => {
      next[student.studentId] = code;
    });
    setDraftStatuses(next);
  };

  const handleSaveAttendance = async () => {
    if (!filters.classDate) {
      onNotify('Please select an attendance date.', 'danger');
      return;
    }
    if (!filters.classSubject) {
      onNotify('Please select (or add) a subject before saving attendance.', 'danger');
      return;
    }

    const entriesToSave = roster
      .filter((st) => Boolean(draftStatuses[st.studentId]))
      .map((st) => ({
        studentId: st.studentId,
        subjectCode: filters.classSubject,
        date: filters.classDate,
        semester: filters.classSemester,
        section: filters.classSection,
        status: draftStatuses[st.studentId]
      }));

    if (entriesToSave.length === 0) {
      onNotify('Mark at least one student before saving attendance.', 'danger');
      return;
    }

    const res = await dispatch(saveAttendanceBatchAsync(entriesToSave));
    if (saveAttendanceBatchAsync.fulfilled.match(res)) {
      onNotify(
        `Saved ${entriesToSave.length} attendance record(s) for ${filters.classSubject} on ${filters.classDate}`
      );
    }
  };

  return (
    <section className="at-panel">
      <div className="at-panel-head">
        <div>
          <h3>Class Attendance Register</h3>
          <p className="at-subtext">
            Select Date, Subject, Semester, and Section — mark Present (P), Absent (A),
            Late (L), Internship Placed (PL), or Official Engagement (E)
          </p>
        </div>
        <span className="at-tag">Duplicate Entry Guard Active</span>
      </div>

      {/* Session Selector Bar */}
      <div className="at-session-grid">
        <div className="at-field">
          <label htmlFor="att-date">Attendance Date</label>
          <input
            id="att-date"
            type="date"
            className="at-input"
            value={filters.classDate}
            onChange={(e) =>
              dispatch(setClassSessionSelection({ date: e.target.value }))
            }
          />
        </div>

        <div className="at-field">
          <label htmlFor="att-subject">Subject</label>
          <select
            id="att-subject"
            className="at-select"
            value={filters.classSubject}
            onChange={(e) =>
              dispatch(setClassSessionSelection({ subject: e.target.value }))
            }
          >
            <option value="">-- Select Subject --</option>
            {subjects.map((sub) => (
              <option key={sub.code} value={sub.code}>
                {sub.code} — {sub.name}
              </option>
            ))}
          </select>
        </div>

        <div className="at-field">
          <label htmlFor="att-sem">Semester</label>
          <select
            id="att-sem"
            className="at-select"
            value={filters.classSemester}
            onChange={(e) =>
              dispatch(setClassSessionSelection({ semester: e.target.value }))
            }
          >
            {SEMESTERS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div className="at-field">
          <label htmlFor="att-sec">Section</label>
          <select
            id="att-sec"
            className="at-select"
            value={filters.classSection}
            onChange={(e) =>
              dispatch(setClassSessionSelection({ section: e.target.value }))
            }
          >
            {SECTIONS.map((sec) => (
              <option key={sec} value={sec}>
                {sec}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Duplicate Prevention / Update Notice */}
      {existingRecordedCount > 0 && filters.classSubject && (
        <div className="at-alert info">
          <strong>Existing Attendance Session Detected:</strong> {existingRecordedCount}{' '}
          student(s) already have attendance recorded for{' '}
          <code>{filters.classSubject}</code> on <code>{filters.classDate}</code>. Saving
          changes updates existing records in place and prevents duplicate entries.
        </div>
      )}

      {duplicateNotice && <div className="at-alert info">{duplicateNotice}</div>}

      {subjects.length === 0 ? (
        <div className="at-empty">
          <h4>No subjects available yet</h4>
          <p>
            Add at least one academic subject and register students in the Student &amp;
            Subject Directory first.
          </p>
          <button
            type="button"
            className="at-btn primary"
            onClick={onSwitchToDirectory}
          >
            Go to Student &amp; Subject Directory
          </button>
        </div>
      ) : roster.length === 0 ? (
        <div className="at-empty">
          <h4>
            No students registered in {filters.classSemester} • {filters.classSection}
          </h4>
          <p>
            Enroll students for this semester and section (matching the subject&rsquo;s
            department) or switch to another class above.
          </p>
          <button
            type="button"
            className="at-btn secondary"
            onClick={onSwitchToDirectory}
          >
            Manage Students
          </button>
        </div>
      ) : (
        <>
          <div className="at-register-toolbar">
            <span className="at-subtext">
              {roster.length} registered student(s) in class •{' '}
              {Object.keys(draftStatuses).length} marked
            </span>
            <div className="at-inline-btns">
              <button
                type="button"
                className="at-btn secondary"
                onClick={() => handleBulkSetAll('P')}
              >
                Mark All Present (P)
              </button>
              <button
                type="button"
                className="at-btn primary"
                disabled={saveStatus === 'saving' || !filters.classSubject}
                onClick={handleSaveAttendance}
              >
                {saveStatus === 'saving'
                  ? 'Saving to Redux & API...'
                  : existingRecordedCount > 0
                  ? 'Update Attendance Records'
                  : 'Save Attendance Records'}
              </button>
            </div>
          </div>

          <div className="at-table-wrap">
            <table className="at-table">
              <thead>
                <tr>
                  <th>Student ID</th>
                  <th>Student Name</th>
                  <th>Department</th>
                  <th>Saved State</th>
                  <th>Mark / Update Status</th>
                </tr>
              </thead>
              <tbody>
                {roster.map((student) => {
                  const selectedCode = draftStatuses[student.studentId] || '';
                  return (
                    <tr key={student.studentId}>
                      <td className="mono">{student.studentId}</td>
                      <td>
                        <strong>{student.name}</strong>
                        <div className="at-dim">{student.email}</div>
                      </td>
                      <td>{student.department}</td>
                      <td>
                        {student.existingRecord ? (
                          <span className="at-pill ok">
                            Recorded: {student.existingRecord.status}
                          </span>
                        ) : (
                          <span className="at-pill neutral">Not marked</span>
                        )}
                      </td>
                      <td>
                        <div className="at-status-group">
                          {ATTENDANCE_STATUSES.map((st) => (
                            <button
                              key={st.code}
                              type="button"
                              className={`at-status-btn code-${st.code} ${
                                selectedCode === st.code ? 'selected' : ''
                              }`}
                              onClick={() =>
                                handleMarkDraft(student.studentId, st.code)
                              }
                              title={st.shortLabel}
                            >
                              {st.code}
                            </button>
                          ))}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
};

export default AttendanceRegisterTab;
