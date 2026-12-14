import React from 'react';
import { useSelector } from 'react-redux';
import { selectDashboardKpis } from '../store/selectors';

const KpiSummaryBar = () => {
  const kpis = useSelector(selectDashboardKpis);
  const threshold = useSelector((state) => state.filters.attendanceThreshold);

  return (
    <section className="at-kpi-grid">
      <div className="at-kpi-card">
        <div className="at-kpi-top">
          <span>Total Students</span>
          <span className="at-tag">Enrolled</span>
        </div>
        <div className="at-kpi-val">{kpis.totalStudents}</div>
        <div className="at-kpi-sub">
          {kpis.totalRecords} total attendance entries
        </div>
      </div>

      <div className="at-kpi-card present">
        <div className="at-kpi-top">
          <span>Present (P)</span>
          <span className="at-tag emerald">{kpis.scopeLabel}</span>
        </div>
        <div className="at-kpi-val emerald-text">{kpis.presentCount}</div>
        <div className="at-kpi-sub">
          PL: {kpis.placedCount} • E: {kpis.engagedCount}
        </div>
      </div>

      <div className="at-kpi-card absent">
        <div className="at-kpi-top">
          <span>Absent (A)</span>
          <span className="at-tag rose">{kpis.scopeLabel}</span>
        </div>
        <div className="at-kpi-val rose-text">{kpis.absentCount}</div>
        <div className="at-kpi-sub">Unexcused absences</div>
      </div>

      <div className="at-kpi-card late">
        <div className="at-kpi-top">
          <span>Late (L)</span>
          <span className="at-tag amber">{kpis.scopeLabel}</span>
        </div>
        <div className="at-kpi-val amber-text">{kpis.lateCount}</div>
        <div className="at-kpi-sub">Late arrivals recorded</div>
      </div>

      <div className="at-kpi-card shortage">
        <div className="at-kpi-top">
          <span>Below {threshold}%</span>
          <span className="at-tag purple">Threshold</span>
        </div>
        <div className="at-kpi-val purple-text">{kpis.belowThresholdCount}</div>
        <div className="at-kpi-sub">
          Overall Avg: {kpis.overallPercentage}%
        </div>
      </div>
    </section>
  );
};

export default KpiSummaryBar;
