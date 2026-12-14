import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  DEPARTMENTS,
  SEMESTERS,
  SECTIONS
} from '../constants';
import {
  createStudentAsync,
  updateStudentAsync,
  deleteStudentAsync
} from '../store/studentsSlice';
import {
  createSubjectAsync,
  deleteSubjectAsync
} from '../store/subjectsSlice';
import {
  setStudentSearch,
  setStudentDepartment,
  setStudentSemester,
  setStudentSection,
  resetStudentFilters
} from '../store/filtersSlice';
import { selectFilteredStudents } from '../store/selectors';

const StudentsDirectoryTab = ({ onNotify }) => {
  const dispatch = useDispatch();
  const filteredStudents = useSelector(selectFilteredStudents);
  const totalStudentsCount = useSelector((state) => state.students.list.length);
  const studentError = useSelector((state) => state.students.error);
  const subjects = useSelector((state) => state.subjects.list);
  const subjectError = useSelector((state) => state.subjects.error);
  const filters = useSelector((state) => state.filters);

  // Student form state
  const [editingStudent, setEditingStudent] = useState(null);
  const [studentId, setStudentId] = useState('');
  const [name, setName] = useState('');
  const [department, setDepartment] = useState(DEPARTMENTS[0]);
  const [semester, setSemester] = useState(SEMESTERS[0]);
  const [section, setSection] = useState(SECTIONS[0]);
  const [email, setEmail] = useState('');
  const [formValidation, setFormValidation] = useState('');

  // Subject form state
  const [subCode, setSubCode] = useState('');
  const [subName, setSubName] = useState('');
  const [subDept, setSubDept] = useState(DEPARTMENTS[0]);
  const [subSem, setSubSem] = useState(SEMESTERS[0]);

  const resetStudentForm = () => {
    setEditingStudent(null);
    setStudentId('');
    setName('');
    setDepartment(DEPARTMENTS[0]);
    setSemester(SEMESTERS[0]);
    setSection(SECTIONS[0]);
    setEmail('');
    setFormValidation('');
  };

  const handleStartEdit = (student) => {
    setEditingStudent(student);
    setStudentId(student.studentId);
    setName(student.name);
    setDepartment(student.department);
    setSemester(student.semester);
    setSection(student.section);
    setEmail(student.email || '');
    setFormValidation('');
  };

  const handleStudentSubmit = async (e) => {
    e.preventDefault();
    if (!studentId.trim() || !name.trim() || !email.trim()) {
      setFormValidation('Student ID, Name, and Email are all required.');
      return;
    }

    setFormValidation('');
    if (editingStudent) {
      const res = await dispatch(
        updateStudentAsync({
          id: editingStudent.id,
          studentId,
          name,
          department,
          semester,
          section,
          email
        })
      );
      if (updateStudentAsync.fulfilled.match(res)) {
        onNotify(`Updated student ${studentId.toUpperCase()}`);
        resetStudentForm();
      }
    } else {
      const res = await dispatch(
        createStudentAsync({
          studentId,
          name,
          department,
          semester,
          section,
          email
        })
      );
      if (createStudentAsync.fulfilled.match(res)) {
        onNotify(`Enrolled student ${res.payload.name} (${res.payload.studentId})`);
        resetStudentForm();
      }
    }
  };

  const handleDeleteStudent = async (student) => {
    if (
      !window.confirm(
        `Delete student record "${student.name}" (${student.studentId}) and their attendance entries?`
      )
    ) {
      return;
    }
    await dispatch(deleteStudentAsync(student));
    if (editingStudent?.studentId === student.studentId) {
      resetStudentForm();
    }
    onNotify(`Removed student ${student.studentId}`, 'danger');
  };

  const handleAddSubject = async (e) => {
    e.preventDefault();
    if (!subCode.trim() || !subName.trim()) return;
    const res = await dispatch(
      createSubjectAsync({
        code: subCode,
        name: subName,
        department: subDept,
        semester: subSem
      })
    );
    if (createSubjectAsync.fulfilled.match(res)) {
      setSubCode('');
      setSubName('');
      onNotify(`Added subject ${res.payload.code}: ${res.payload.name}`);
    }
  };

  return (
    <div className="at-tab-stack">
      <div className="at-two-col">
        {/* Add / Edit Student Form */}
        <aside className="at-panel">
          <div className="at-panel-head">
            <h3>{editingStudent ? 'Edit Student Record' : 'Register Student'}</h3>
            <span className="at-tag">studentsSlice</span>
          </div>

          {(formValidation || studentError) && (
            <div className="at-alert error">{formValidation || studentError}</div>
          )}

          <form onSubmit={handleStudentSubmit} className="at-form">
            <div className="at-field">
              <label htmlFor="st-id">Student ID *</label>
              <input
                id="st-id"
                type="text"
                className="at-input"
                placeholder="e.g., TIU-BCA-042"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                disabled={Boolean(editingStudent)}
                required
              />
            </div>

            <div className="at-field">
              <label htmlFor="st-name">Full Name *</label>
              <input
                id="st-name"
                type="text"
                className="at-input"
                placeholder="Student full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="at-field">
              <label htmlFor="st-email">Email Address *</label>
              <input
                id="st-email"
                type="email"
                className="at-input"
                placeholder="student@university.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="at-field">
              <label htmlFor="st-dept">Department</label>
              <select
                id="st-dept"
                className="at-select"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div className="at-row-2">
              <div className="at-field">
                <label htmlFor="st-sem">Semester</label>
                <select
                  id="st-sem"
                  className="at-select"
                  value={semester}
                  onChange={(e) => setSemester(e.target.value)}
                >
                  {SEMESTERS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div className="at-field">
                <label htmlFor="st-sec">Section</label>
                <select
                  id="st-sec"
                  className="at-select"
                  value={section}
                  onChange={(e) => setSection(e.target.value)}
                >
                  {SECTIONS.map((sec) => (
                    <option key={sec} value={sec}>
                      {sec}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="at-btn-row">
              <button type="submit" className="at-btn primary full">
                {editingStudent ? 'Save Changes' : '+ Add Student'}
              </button>
              {editingStudent && (
                <button
                  type="button"
                  className="at-btn secondary"
                  onClick={resetStudentForm}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </aside>

        {/* Student Directory Search, Filters & Table */}
        <section className="at-panel">
          <div className="at-panel-head">
            <div>
              <h3>Enrolled Student Directory</h3>
              <p className="at-subtext">
                Showing {filteredStudents.length} of {totalStudentsCount} student(s)
              </p>
            </div>
          </div>

          <div className="at-filter-strip">
            <input
              type="text"
              className="at-input search-grow"
              placeholder="Search students by ID, name, or email..."
              value={filters.studentSearch}
              onChange={(e) => dispatch(setStudentSearch(e.target.value))}
            />

            <select
              className="at-select"
              value={filters.studentDepartment}
              onChange={(e) => dispatch(setStudentDepartment(e.target.value))}
            >
              <option value="ALL">All Departments</option>
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>

            <select
              className="at-select"
              value={filters.studentSemester}
              onChange={(e) => dispatch(setStudentSemester(e.target.value))}
            >
              <option value="ALL">All Semesters</option>
              {SEMESTERS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <select
              className="at-select"
              value={filters.studentSection}
              onChange={(e) => dispatch(setStudentSection(e.target.value))}
            >
              <option value="ALL">All Sections</option>
              {SECTIONS.map((sec) => (
                <option key={sec} value={sec}>
                  {sec}
                </option>
              ))}
            </select>

            {(filters.studentSearch ||
              filters.studentDepartment !== 'ALL' ||
              filters.studentSemester !== 'ALL' ||
              filters.studentSection !== 'ALL') && (
              <button
                type="button"
                className="at-btn secondary"
                onClick={() => dispatch(resetStudentFilters())}
              >
                Reset
              </button>
            )}
          </div>

          {totalStudentsCount === 0 ? (
            <div className="at-empty">
              <h4>No student records added yet</h4>
              <p>
                Register students using the form on the left to start tracking class
                attendance and generating reports.
              </p>
            </div>
          ) : filteredStudents.length === 0 ? (
            <div className="at-empty">
              <h4>No students match your search or filter criteria</h4>
              <p>Try resetting the department, semester, section, or search query.</p>
            </div>
          ) : (
            <div className="at-table-wrap">
              <table className="at-table">
                <thead>
                  <tr>
                    <th>Student ID</th>
                    <th>Name &amp; Email</th>
                    <th>Department</th>
                    <th>Class</th>
                    <th>Attendance %</th>
                    <th className="right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.map((st) => (
                    <tr key={st.studentId}>
                      <td className="mono">{st.studentId}</td>
                      <td>
                        <strong>{st.name}</strong>
                        <div className="at-dim">{st.email}</div>
                      </td>
                      <td>{st.department}</td>
                      <td>
                        {st.semester} • {st.section}
                      </td>
                      <td>
                        {st.totalSessions === 0 ? (
                          <span className="at-pill neutral">No classes yet</span>
                        ) : (
                          <span
                            className={`at-pill ${
                              st.isBelowThreshold ? 'danger' : 'ok'
                            }`}
                          >
                            {st.percentage}% ({st.attendedCredits}/{st.totalSessions})
                          </span>
                        )}
                      </td>
                      <td className="right">
                        <div className="at-inline-btns">
                          <button
                            type="button"
                            className="at-mini-btn"
                            onClick={() => handleStartEdit(st)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="at-mini-btn danger"
                            onClick={() => handleDeleteStudent(st)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      {/* Subjects Management Panel */}
      <section className="at-panel">
        <div className="at-panel-head">
          <div>
            <h3>Academic Subjects Management</h3>
            <p className="at-subtext">
              Add subjects here so they appear in the Attendance Register and Reports
            </p>
          </div>
          <span className="at-tag">subjectsSlice</span>
        </div>

        {subjectError && <div className="at-alert error">{subjectError}</div>}

        <form onSubmit={handleAddSubject} className="at-subject-form">
          <input
            type="text"
            className="at-input"
            placeholder="Subject Code (e.g., BCA701) *"
            value={subCode}
            onChange={(e) => setSubCode(e.target.value)}
            required
          />
          <input
            type="text"
            className="at-input grow"
            placeholder="Subject Title (e.g., Modern React & Redux) *"
            value={subName}
            onChange={(e) => setSubName(e.target.value)}
            required
          />
          <select
            className="at-select"
            value={subDept}
            onChange={(e) => setSubDept(e.target.value)}
          >
            {DEPARTMENTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
          <select
            className="at-select"
            value={subSem}
            onChange={(e) => setSubSem(e.target.value)}
          >
            {SEMESTERS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <button type="submit" className="at-btn primary">
            + Add Subject
          </button>
        </form>

        {subjects.length === 0 ? (
          <p className="at-dim" style={{ marginTop: '0.85rem' }}>
            No subjects configured yet. Add a subject code and name above.
          </p>
        ) : (
          <div className="at-subject-chips">
            {subjects.map((sub) => (
              <div key={sub.code} className="at-subject-chip">
                <span>
                  <strong>{sub.code}</strong> — {sub.name} ({sub.department},{' '}
                  {sub.semester})
                </span>
                <button
                  type="button"
                  onClick={() => dispatch(deleteSubjectAsync(sub.code))}
                  title="Remove subject"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default StudentsDirectoryTab;
