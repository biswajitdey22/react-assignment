import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { loginUserAsync, clearAuthError } from '../store/authSlice';

const LoginPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, status, error } = useSelector((state) => state.auth);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const redirectPath = location.state?.from || '/';

  useEffect(() => {
    if (user) {
      navigate(redirectPath, { replace: true });
    }
    return () => {
      dispatch(clearAuthError());
    };
  }, [user, redirectPath, navigate, dispatch]);

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(loginUserAsync({ username, password }));
  };

  return (
    <div className="ec-auth-wrapper">
      <section className="ec-auth-card">
        <span className="ec-cat-tag">Redux Authentication Slice</span>
        <h1 className="ec-page-title">Sign In to Continue</h1>
        <p className="ec-page-subtitle">
          Enter your username and password (min 4 characters) to establish a session and
          unlock protected Checkout &amp; Order History routes.
        </p>

        {location.state?.from && (
          <div className="ec-alert info">
            Protected Route Guard: Please sign in to access{' '}
            <code>{location.state.from}</code>.
          </div>
        )}

        {error && <div className="ec-alert error">{error}</div>}

        <form onSubmit={handleSubmit} className="ec-form">
          <div className="ec-field">
            <label htmlFor="login-username">Username or Email *</label>
            <input
              id="login-username"
              type="text"
              className="ec-input"
              placeholder="Enter your username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>

          <div className="ec-field">
            <label htmlFor="login-password">Password *</label>
            <input
              id="login-password"
              type="password"
              className="ec-input"
              placeholder="Minimum 4 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="ec-btn primary full"
            disabled={status === 'loading'}
          >
            {status === 'loading' ? 'Authenticating Session...' : 'Sign In'}
          </button>
        </form>
      </section>
    </div>
  );
};

export default LoginPage;
