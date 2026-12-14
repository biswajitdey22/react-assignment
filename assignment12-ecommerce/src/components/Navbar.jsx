import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { selectCartItemCount } from '../store/selectors';
import { logout } from '../store/authSlice';

const Navbar = ({ onToggleInspector }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const cartCount = useSelector(selectCartItemCount);
  const user = useSelector((state) => state.auth.user);
  const telemetryCount = useSelector((state) => state.telemetry.events.length);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/');
  };

  return (
    <header className="ec-navbar">
      <div className="ec-navbar-inner">
        <Link to="/" className="ec-brand">
          <span className="ec-brand-logo">NovaMart</span>
          <span className="ec-brand-tag">Assignment 12 • Redux Toolkit Store</span>
        </Link>

        <nav className="ec-nav-links">
          <NavLink
            to="/"
            end
            className={({ isActive }) => `ec-nav-link ${isActive ? 'active' : ''}`}
          >
            Catalog
          </NavLink>

          <NavLink
            to="/orders"
            className={({ isActive }) => `ec-nav-link ${isActive ? 'active' : ''}`}
          >
            Orders
          </NavLink>

          <NavLink
            to="/cart"
            className={({ isActive }) =>
              `ec-nav-link ec-cart-pill ${isActive ? 'active' : ''}`
            }
          >
            Cart
            <span className="ec-badge">{cartCount}</span>
          </NavLink>

          <button
            type="button"
            className="ec-inspector-btn"
            onClick={onToggleInspector}
            title="Inspect custom Redux middleware logs"
          >
            Middleware ({telemetryCount})
          </button>

          {user ? (
            <div className="ec-auth-box">
              <span className="ec-user-chip">@{user.username}</span>
              <button
                type="button"
                className="ec-btn secondary small"
                onClick={handleLogout}
              >
                Logout
              </button>
            </div>
          ) : (
            <Link to="/login" className="ec-btn primary small">
              Sign In
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
