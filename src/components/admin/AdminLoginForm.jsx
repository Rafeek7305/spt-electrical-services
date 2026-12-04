import { useState } from 'react';
import { Link } from 'react-router-dom';
import logoImg from '../../assets/logo/logo.png';
import { IconZap, IconArrowRight } from '../common/Icons';
import './AdminLoginForm.css';

export const AdminLoginForm = ({ onLoginSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const trimmedEmail = email.trim();
    if (!trimmedEmail && !password) {
      setError('Please enter your email and password.');
      return;
    }
    if (!trimmedEmail) {
      setError('Please enter your email address.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setIsSubmitting(true);
    try {
      await onLoginSuccess({ email: trimmedEmail, password }, setError);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="admin-login-page">
      <div className="admin-login-glow" aria-hidden="true"></div>

      <div className="admin-login-card">
        <div className="admin-login-brand">
          <img
            src={logoImg}
            alt="S.P.T. Electrical Services Logo"
            className="admin-login-logo"
          />
        </div>

        <div className="admin-login-header">
          <span className="admin-login-badge">
            <IconZap size={14} />
            <span>Admin Portal</span>
          </span>
          <h1 className="admin-login-title">Admin Login</h1>
          <p className="admin-login-subtitle">
            Sign in to add and manage projects for S.P.T. Electrical Services.
          </p>
        </div>

        {error && (
          <div className="admin-alert-error" role="alert">
            {error}
          </div>
        )}

        <form className="admin-login-form" onSubmit={handleSubmit} noValidate>
          <div className="admin-form-group">
            <label htmlFor="admin-email">Email Address</label>
            <input
              id="admin-email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError('');
              }}
              placeholder="admin@sptelectrical.com"
              autoComplete="email"
              required
            />
          </div>

          <div className="admin-form-group">
            <label htmlFor="admin-password">Password</label>
            <div className="admin-password-wrap">
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Enter your password"
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                className="admin-password-toggle"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary admin-login-submit"
            disabled={isSubmitting}
          >
            <span>{isSubmitting ? 'Signing in...' : 'Login'}</span>
            <IconArrowRight size={17} />
          </button>
        </form>

        <div className="admin-login-footer">
          <Link to="/" className="admin-back-link">
            &larr; Back to Public Website
          </Link>
        </div>
      </div>
    </div>
  );
};

