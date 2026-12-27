import { useState } from 'react';
import { Link } from 'react-router-dom';
import logoImg from '../../assets/logo/logo.png';
import { IconZap, IconArrowRight } from '../common/Icons';
import { isAuthorizedAdminPhone, normalizePhoneNumber } from '../../services/authService';
import './AdminLoginForm.css';

export const AdminLoginForm = ({ onLoginSuccess, onCreateAccount }) => {
  // Views: 'phone' | 'create' (login view hidden for now)
  const [view, setView] = useState('phone');

  // Login state
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Phone verification state
  const [phone, setPhone] = useState('');

  // Create account state
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);

  // Shared UI state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const switchView = (nextView) => {
    setError('');
    setSuccessMsg('');
    setView(nextView);
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    const trimmedIdentifier = identifier.trim();
    if (!trimmedIdentifier && !password) {
      setError('Please enter your email/username and password.');
      return;
    }
    if (!trimmedIdentifier) {
      setError('Please enter your email address or username.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setIsSubmitting(true);
    try {
      await onLoginSuccess({ email: trimmedIdentifier, password }, setError);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePhoneSubmit = (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    const normalized = normalizePhoneNumber(phone);
    if (!normalized) {
      setError('Please enter your phone number.');
      return;
    }

    if (!isAuthorizedAdminPhone(normalized)) {
      setError('Unauthorized phone number. Please enter the authorized admin number.');
      return;
    }

    setPhone(normalized);
    setNewUsername('');
    setNewPassword('');
    setShowNewPassword(false);
    setView('create');
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    const trimmedUsername = newUsername.trim();
    if (!trimmedUsername && !newPassword) {
      setError('Please enter both email username and password.');
      return;
    }
    if (!trimmedUsername) {
      setError('Please enter a valid email address.');
      return;
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(trimmedUsername)) {
      setError('Please enter a valid email address (e.g., admin@sptelectrical.com).');
      return;
    }
    if (!newPassword) {
      setError('Please enter a password.');
      return;
    }

    setIsSubmitting(true);
    try {
      const created = await onCreateAccount(
        { phone, username: trimmedUsername, password: newPassword },
        setError
      );
      if (created) {
        setNewUsername('');
        setNewPassword('');
        setSuccessMsg('Account created in Firebase successfully!');
      }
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

        {view === 'login' && (
          <>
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

            {successMsg && (
              <div className="admin-alert-success" role="status">
                {successMsg}
              </div>
            )}

            <form className="admin-login-form" onSubmit={handleLoginSubmit} noValidate>
              <div className="admin-form-group">
                <label htmlFor="admin-identifier">Email or Username</label>
                <input
                  id="admin-identifier"
                  type="text"
                  value={identifier}
                  onChange={(e) => {
                    setIdentifier(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="admin@sptelectrical.com or username"
                  autoComplete="username"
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

            <div className="admin-login-actions">
              <button
                type="button"
                className="admin-secondary-link"
                onClick={() => switchView('phone')}
              >
                Create Account with Phone Number
              </button>
            </div>
          </>
        )}

        {view === 'phone' && (
          <>
            <div className="admin-login-header">
              <span className="admin-login-badge">
                <IconZap size={14} />
                <span>Phone Verification</span>
              </span>
              <h1 className="admin-login-title">Enter Phone Number</h1>
              <p className="admin-login-subtitle">
                Enter your authorized phone number to create an admin account.
              </p>
            </div>

            {error && (
              <div className="admin-alert-error" role="alert">
                {error}
              </div>
            )}

            <form className="admin-login-form" onSubmit={handlePhoneSubmit} noValidate>
              <div className="admin-form-group">
                <label htmlFor="admin-phone">Phone Number</label>
                <input
                  id="admin-phone"
                  type="tel"
                  inputMode="numeric"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Enter 10-digit phone number"
                  autoComplete="tel"
                  required
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary admin-login-submit"
              >
                <span>Verify &amp; Continue</span>
                <IconArrowRight size={17} />
              </button>
            </form>

            <button
              type="button"
              className="admin-login-secondary-btn"
              onClick={() => switchView('login')}
            >
              <span>Login</span>
              <IconArrowRight size={17} />
            </button>
          </>
        )}

        {view === 'create' && (
          <>
            <div className="admin-login-header">
              <span className="admin-login-badge">
                <IconZap size={14} />
                <span>Create Account</span>
              </span>
              <h1 className="admin-login-title">Create Username &amp; Password</h1>
              <p className="admin-login-subtitle">
                Phone verified ({phone}). Set your admin username and password.
              </p>
            </div>

            {error && (
              <div className="admin-alert-error" role="alert">
                {error}
              </div>
            )}

            {successMsg && (
              <div className="admin-alert-success" role="status">
                {successMsg}
              </div>
            )}

            <form className="admin-login-form" onSubmit={handleCreateSubmit} noValidate>
              <div className="admin-form-group">
                <label htmlFor="create-username">Username (Email)</label>
                <input
                  id="create-username"
                  type="email"
                  value={newUsername}
                  onChange={(e) => {
                    setNewUsername(e.target.value);
                    if (error) setError('');
                    if (successMsg) setSuccessMsg('');
                  }}
                  placeholder="admin@sptelectrical.com"
                  autoComplete="email"
                  required
                />
              </div>

              <div className="admin-form-group">
                <label htmlFor="create-password">Password</label>
                <div className="admin-password-wrap">
                  <input
                    id="create-password"
                    type={showNewPassword ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => {
                      setNewPassword(e.target.value);
                      if (error) setError('');
                      if (successMsg) setSuccessMsg('');
                    }}
                    placeholder="Enter password"
                    autoComplete="new-password"
                    required
                  />
                  <button
                    type="button"
                    className="admin-password-toggle"
                    onClick={() => setShowNewPassword((prev) => !prev)}
                    aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                  >
                    {showNewPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary admin-login-submit"
                disabled={isSubmitting}
              >
                <span>{isSubmitting ? 'Creating Account...' : 'Create Account'}</span>
                <IconArrowRight size={17} />
              </button>
            </form>

            <div className="admin-login-actions">
              <button
                type="button"
                className="admin-secondary-link"
                onClick={() => switchView('phone')}
              >
                &larr; Change Phone Number
              </button>
            </div>
          </>
        )}

        <div className="admin-login-footer">
          <Link to="/" className="admin-back-link">
            &larr; Back to Public Website
          </Link>
        </div>
      </div>
    </div>
  );
};
