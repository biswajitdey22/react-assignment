import React, { useState, useEffect, useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { API_BASE_URL } from './constants';
import { fetchStudentsAsync } from './store/studentsSlice';
import { fetchSubjectsAsync } from './store/subjectsSlice';
import { fetchAttendanceAsync } from './store/attendanceSlice';
import KpiSummaryBar from './components/KpiSummaryBar';
import AttendanceRegisterTab from './components/AttendanceRegisterTab';
import StudentsDirectoryTab from './components/StudentsDirectoryTab';
import AnalyticsChartsTab from './components/AnalyticsChartsTab';
import ReportsTab from './components/ReportsTab';
import MiddlewareMonitorModal from './components/MiddlewareMonitorModal';

const TABS = [
  { id: 'register', label: '1. Mark Attendance' },
  { id: 'directory', label: '2. Students & Subjects' },
  { id: 'analytics', label: '3. Summaries, Threshold & Charts' },
  { id: 'reports', label: '4. Daily & Monthly Reports' }
];

const App = () => {
  const dispatch = useDispatch();
  const [activeTab, setActiveTab] = useState('directory');
  const [monitorOpen, setMonitorOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const studentsStatus = useSelector((state) => state.students.status);
  const attendanceStatus = useSelector((state) => state.attendance.status);
  const logsCount = useSelector((state) => state.telemetry.logs.length);

  const syncWithApi = useCallback(() => {
    dispatch(fetchStudentsAsync());
    dispatch(fetchSubjectsAsync());
    dispatch(fetchAttendanceAsync());
  }, [dispatch]);

  useEffect(() => {
    syncWithApi();
  }, [syncWithApi]);

  const notify = (message, variant = 'success') => {
    setToast({ message, variant });
    setTimeout(() => {
      setToast((prev) => (prev && prev.message === message ? null : prev));
    }, 3200);
  };

  const isApiLoading =
    studentsStatus === 'loading' || attendanceStatus === 'loading';
  const isApiOffline =
    studentsStatus === 'failed' || attendanceStatus === 'failed';

  return (
    <div className="at-app">
      {toast && (
        <aside className={`at-toast ${toast.variant}`} role="status">
          {toast.message}
        </aside>
      )}

      <header className="at-navbar">
        <div className="at-navbar-inner">
          <div className="at-brand">
            <span className="at-brand-logo">AttendPulse</span>
            <span className="at-brand-tag">
              Assignment 13 • Redux Toolkit Student Attendance ERP
            </span>
          </div>

          <div className="at-nav-right">
            <span
              className={`at-api-pill ${
                isApiLoading ? 'loading' : isApiOffline ? 'offline' : 'online'
              }`}
            >
              {isApiLoading
                ? 'Syncing API...'
                : isApiOffline
                ? 'Local Storage Mode (API Offline)'
                : `API Connected (${API_BASE_URL})`}
            </span>

            {isApiOffline && (
              <button
                type="button"
                className="at-btn secondary"
                onClick={syncWithApi}
              >
                Retry API
              </button>
            )}

            <button
              type="button"
              className="at-monitor-btn"
              onClick={() => setMonitorOpen(true)}
            >
              Middleware ({logsCount})
            </button>
          </div>
        </div>
      </header>

      <main className="at-container">
        {/* Global Summary KPIs: Total, Present, Absent, Late, Shortage (<45%) */}
        <KpiSummaryBar />

        {/* Navigation Tabs */}
        <nav className="at-tabs" role="tablist">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              className={`at-tab-btn ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        {/* Active View */}
        {activeTab === 'register' && (
          <AttendanceRegisterTab
            onNotify={notify}
            onSwitchToDirectory={() => setActiveTab('directory')}
          />
        )}

        {activeTab === 'directory' && (
          <StudentsDirectoryTab onNotify={notify} />
        )}

        {activeTab === 'analytics' && <AnalyticsChartsTab />}

        {activeTab === 'reports' && <ReportsTab onNotify={notify} />}
      </main>

      <MiddlewareMonitorModal
        isOpen={monitorOpen}
        onClose={() => setMonitorOpen(false)}
      />

      <footer className="at-footer">
        <div className="at-footer-inner">
          <span>AttendPulse • Assignment 13 Student Attendance Management System</span>
          <span>
            Redux Toolkit • Multiple Slices • Memoized Selectors • Recharts • CSV Export
          </span>
        </div>
      </footer>
    </div>
  );
};

export default App;
