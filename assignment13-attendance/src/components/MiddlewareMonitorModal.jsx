import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { clearActionLogs } from '../store/telemetrySlice';

const MiddlewareMonitorModal = ({ isOpen, onClose }) => {
  const dispatch = useDispatch();
  const logs = useSelector((state) => state.telemetry.logs);

  if (!isOpen) return null;

  return (
    <div className="at-modal-backdrop" onClick={onClose}>
      <aside className="at-modal" onClick={(e) => e.stopPropagation()}>
        <div className="at-panel-head">
          <div>
            <h3>Redux Custom Middleware Monitor</h3>
            <p className="at-subtext">
              Logs dispatched actions, async lifecycles, and reducer execution timings
            </p>
          </div>
          <div className="at-inline-btns">
            <button
              type="button"
              className="at-btn secondary"
              onClick={() => dispatch(clearActionLogs())}
            >
              Clear
            </button>
            <button
              type="button"
              className="at-btn secondary"
              onClick={onClose}
            >
              ✕
            </button>
          </div>
        </div>

        <div className="at-log-scroll">
          {logs.length === 0 ? (
            <p className="at-dim">
              Interact with students, subjects, filters, or attendance to inspect
              dispatched Redux actions.
            </p>
          ) : (
            <ul className="at-log-list">
              {logs.map((entry) => (
                <li key={entry.id} className="at-log-row">
                  <span className="mono">{entry.type}</span>
                  <span className="at-dim">
                    {entry.timestamp} • {entry.durationMs}ms
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>
    </div>
  );
};

export default MiddlewareMonitorModal;
