import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import { ATTENDANCE_STATUSES } from '../constants';
import { setAttendanceThreshold } from '../store/filtersSlice';
import {
  selectStudentAttendanceSummaries,
  selectBelowThresholdStudents,
  selectSubjectAttendanceSummaries,
  selectDateAttendanceSummaries
} from '../store/selectors';

const AnalyticsChartsTab = () => {
  const dispatch = useDispatch();
  const threshold = useSelector((state) => state.filters.attendanceThreshold);
  const studentSummaries = useSelector(selectStudentAttendanceSummaries);
  const belowThresholdStudents = useSelector(selectBelowThresholdStudents);
  const subjectSummaries = useSelector(selectSubjectAttendanceSummaries);
  const dateSummaries = useSelector(selectDateAttendanceSummaries);
  const allRecords = useSelector((state) => state.attendance.records);

  const studentChartData = studentSummaries
    .filter((s) => s.totalSessions > 0)
    .map((s) => ({
      name: `${s.name} (${s.studentId})`,
      shortName: s.name.split(' ')[0],
      percentage: s.percentage
    }));

  const statusDistribution = ATTENDANCE_STATUSES.map((st) => ({
    name: st.shortLabel,
    value: allRecords.filter((r) => r.status === st.code).length,
    color: st.color
  })).filter((d) => d.value > 0);

  return (
    <div className="at-tab-stack">
      {/* Configurable Shortage Threshold & Below-Threshold Alert Panel */}
      <section className="at-panel">
        <div className="at-threshold-head">
          <div>
            <h3>Configurable Attendance Shortage Detector</h3>
            <p className="at-subtext">
              Identify students whose individual attendance falls below the configured
              threshold (default 45%)
            </p>
          </div>

          <div className="at-threshold-control">
            <label htmlFor="th-input">Threshold: {threshold}%</label>
            <input
              id="th-input"
              type="range"
              min="10"
              max="90"
              step="1"
              value={threshold}
              onChange={(e) =>
                dispatch(setAttendanceThreshold(Number(e.target.value)))
              }
            />
            <input
              type="number"
              min="1"
              max="100"
              className="at-input small-num"
              value={threshold}
              onChange={(e) =>
                dispatch(setAttendanceThreshold(Number(e.target.value)))
              }
            />
          </div>
        </div>

        {belowThresholdStudents.length === 0 ? (
          <div className="at-alert ok">
            No students currently fall below the {threshold}% attendance threshold.
          </div>
        ) : (
          <div className="at-table-wrap">
            <table className="at-table">
              <thead>
                <tr>
                  <th>Student ID</th>
                  <th>Name</th>
                  <th>Class</th>
                  <th>Attended / Conducted</th>
                  <th>Percentage</th>
                  <th>Deficit Status</th>
                </tr>
              </thead>
              <tbody>
                {belowThresholdStudents.map((st) => (
                  <tr key={st.studentId}>
                    <td className="mono">{st.studentId}</td>
                    <td>
                      <strong>{st.name}</strong>
                    </td>
                    <td>
                      {st.department} • {st.semester} ({st.section})
                    </td>
                    <td>
                      {st.attendedCredits} / {st.totalSessions}
                    </td>
                    <td>
                      <span className="at-pill danger">{st.percentage}%</span>
                    </td>
                    <td className="rose-text">
                      Below {threshold}% threshold
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Recharts Attendance Percentage Visualizations */}
      <div className="at-charts-grid">
        <section className="at-panel">
          <div className="at-panel-head">
            <h3>Individual Student Attendance %</h3>
            <span className="at-tag">Bar Chart</span>
          </div>

          {studentChartData.length === 0 ? (
            <div className="at-empty">
              <p>Record attendance sessions to plot individual student percentages.</p>
            </div>
          ) : (
            <div style={{ width: '100%', height: 280 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={studentChartData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="rgba(255,255,255,0.08)"
                  />
                  <XAxis
                    dataKey="shortName"
                    tick={{ fill: '#94a3b8', fontSize: 12 }}
                  />
                  <YAxis
                    domain={[0, 100]}
                    tick={{ fill: '#94a3b8', fontSize: 12 }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0b0f19',
                      border: '1px solid rgba(255,255,255,0.16)',
                      borderRadius: 8
                    }}
                    formatter={(v) => [`${v}%`, 'Attendance']}
                  />
                  <ReferenceLine
                    y={threshold}
                    stroke="#f43f5e"
                    strokeDasharray="4 4"
                    label={{
                      value: `${threshold}% Min`,
                      fill: '#fda4af',
                      fontSize: 11
                    }}
                  />
                  <Bar
                    dataKey="percentage"
                    fill="#38bdf8"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={46}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        <section className="at-panel">
          <div className="at-panel-head">
            <h3>Status Distribution (P / A / L / PL / E)</h3>
            <span className="at-tag">Pie Chart</span>
          </div>

          {statusDistribution.length === 0 ? (
            <div className="at-empty">
              <p>Mark class attendance to visualize overall status distribution.</p>
            </div>
          ) : (
            <div style={{ width: '100%', height: 280 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusDistribution}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={54}
                    outerRadius={90}
                    paddingAngle={3}
                  >
                    {statusDistribution.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0b0f19',
                      border: '1px solid rgba(255,255,255,0.16)',
                      borderRadius: 8
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>
      </div>

      {/* Summaries by Subject, Student, and Date */}
      <div className="at-charts-grid">
        <section className="at-panel">
          <div className="at-panel-head">
            <h3>Summary by Subject</h3>
            <span className="at-tag">Derived State</span>
          </div>
          {subjectSummaries.length === 0 ? (
            <p className="at-dim">No subjects configured yet.</p>
          ) : (
            <div className="at-table-wrap">
              <table className="at-table">
                <thead>
                  <tr>
                    <th>Subject</th>
                    <th>Entries</th>
                    <th>P / A / L / PL / E</th>
                    <th>Attendance %</th>
                  </tr>
                </thead>
                <tbody>
                  {subjectSummaries.map((sub) => (
                    <tr key={sub.code}>
                      <td>
                        <strong>{sub.code}</strong>
                        <div className="at-dim">{sub.name}</div>
                      </td>
                      <td>{sub.totalSessions}</td>
                      <td>
                        {sub.present} / {sub.absent} / {sub.late} / {sub.placed} /{' '}
                        {sub.engaged}
                      </td>
                      <td>
                        <span className="at-pill ok">{sub.percentage}%</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="at-panel">
          <div className="at-panel-head">
            <h3>Summary by Date</h3>
            <span className="at-tag">Daily Totals</span>
          </div>
          {dateSummaries.length === 0 ? (
            <p className="at-dim">No attendance dates recorded yet.</p>
          ) : (
            <div className="at-table-wrap">
              <table className="at-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Total Marked</th>
                    <th>P / A / L / PL / E</th>
                    <th>Attendance %</th>
                  </tr>
                </thead>
                <tbody>
                  {dateSummaries.map((d) => (
                    <tr key={d.date}>
                      <td className="mono">{d.date}</td>
                      <td>{d.totalSessions}</td>
                      <td>
                        {d.present} / {d.absent} / {d.late} / {d.placed} /{' '}
                        {d.engaged}
                      </td>
                      <td>
                        <span className="at-pill ok">{d.percentage}%</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default AnalyticsChartsTab;
