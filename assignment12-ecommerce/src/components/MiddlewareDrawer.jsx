import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { clearTelemetryEvents } from '../store/telemetrySlice';

const MiddlewareDrawer = ({ isOpen, onClose }) => {
  const dispatch = useDispatch();
  const events = useSelector((state) => state.telemetry.events);

  if (!isOpen) return null;

  return (
    <div className="ec-drawer-backdrop" onClick={onClose}>
      <aside className="ec-drawer" onClick={(e) => e.stopPropagation()}>
        <div className="ec-drawer-header">
          <div>
            <h3>Redux Custom Middleware Log</h3>
            <p>Live action analytics &amp; async lifecycle telemetry</p>
          </div>
          <div className="ec-drawer-actions">
            <button
              type="button"
              className="ec-btn secondary small"
              onClick={() => dispatch(clearTelemetryEvents())}
            >
              Clear
            </button>
            <button
              type="button"
              className="ec-btn secondary small"
              onClick={onClose}
            >
              ✕
            </button>
          </div>
        </div>

        <div className="ec-drawer-body">
          {events.length === 0 ? (
            <p className="ec-muted-text">
              Interact with the store (filter, add to cart, sign in) to inspect
              dispatched Redux actions.
            </p>
          ) : (
            <ul className="ec-log-list">
              {events.map((ev) => (
                <li
                  key={ev.id}
                  className={`ec-log-item ${ev.isAsync ? 'async' : ''}`}
                >
                  <div className="ec-log-type">{ev.type}</div>
                  <div className="ec-log-meta">
                    <span>{ev.timestamp}</span>
                    <span>{ev.durationMs} ms</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>
    </div>
  );
};

export default MiddlewareDrawer;
