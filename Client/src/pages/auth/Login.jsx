
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import {
  Sun,
  Moon,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Users,
  CalendarDays,
} from 'lucide-react';

import { useTheme } from '../../context/useTheme.js';
import { useAuth } from '../../context/useAuth.js';
import { loginUser } from '../../services/authService.js';

import './login.css';

function Login() {
  const { theme, toggleTheme } = useTheme();
  const { login } = useAuth();

  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError('');

    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }

    try {
      setLoading(true);

      const data = await loginUser({
        email: email.trim().toLowerCase(),
        password,
      });

      // Validate backend response
      if (!data?.token || !data?.user) {
        throw new Error(
          'Invalid response received from the server.'
        );
      }

      const { role } = data.user;

      // Determine dashboard based on backend role
      let dashboardPath;

      switch (role) {
        case 'HIRING_MANAGER':
          dashboardPath = '/hr/attendance';
          break;

        case 'EMPLOYEE':
          dashboardPath = '/employee/attendance';
          break;

        case 'TEAM_MANAGER':
          dashboardPath = '/manager/dashboard';
          break;

        default:
          throw new Error(
            `Unsupported user role: ${role}`
          );
      }

      // Update global authentication state
      login(data.token, data.user);

      // Navigate to the appropriate dashboard
      navigate(dashboardPath, { replace: true });

    } catch (err) {
      const errorMessage =
        err.response?.data?.message ||
        err.message ||
        'Unable to login. Please try again.';

      setError(errorMessage);

    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-page">

      {/* Brand Panel */}
      <section className="login-brand">

        <div className="brand-top">
          <div className="brand-logo">S</div>
          <span>StaffSync</span>
        </div>

        <div className="brand-content">

          <p className="eyebrow">
            PEOPLE. PROCESSES. PROGRESS.
          </p>

          <h1>
            Better work
            <br />
            starts with
            <br />
            <span>better people.</span>
          </h1>

          <p className="brand-description">
            A smarter space to manage your people,
            build connections and keep your
            organization moving forward.
          </p>

          <div className="brand-features">

            <div>
              <Users size={18} />
              <span>People management</span>
            </div>

            <div>
              <CalendarDays size={18} />
              <span>Seamless attendance</span>
            </div>

            <div>
              <ShieldCheck size={18} />
              <span>Organized workflows</span>
            </div>

          </div>
        </div>

        <div className="brand-footer">
          <span>BUILT FOR PEOPLE, DESIGNED FOR WORK.</span>
          <span>© 2026 StaffSync</span>
        </div>

      </section>

      {/* Login Panel */}
      <section className="login-main">

        <div className="login-topbar">

          <Link to="/register" className="login-back">
            Back
          </Link>

          <span className="mobile-brand">
            StaffSync
          </span>

          <button
            className="theme-toggle"
            onClick={toggleTheme}
            type="button"
            aria-label="Switch color theme"
          >
            {theme === 'light' ? (
              <Moon size={18} />
            ) : (
              <Sun size={18} />
            )}

            <span>
              {theme === 'light' ? 'Dark mode' : 'Light mode'}
            </span>
          </button>

        </div>

        <div className="login-content">

          <div className="login-heading">

            <p className="eyebrow">
              YOUR WORKSPACE AWAITS
            </p>

            <h2>Welcome back.</h2>

            <p>
              Enter your credentials to access your account.
            </p>

          </div>

          <form onSubmit={handleSubmit}>

            {/* Email */}
            <div className="form-field">

              <label htmlFor="email">
                Work email
              </label>

              <input
                id="email"
                type="email"
                placeholder="name@company.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError('');
                }}
                autoComplete="email"
                required
              />

            </div>

            {/* Password */}
            <div className="form-field">

              <div className="password-label">

                <label htmlFor="password">
                  Password
                </label>

              </div>

              <div className="password-wrapper">

                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError('');
                  }}
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() =>
                    setShowPassword((prev) => !prev)
                  }
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>

              </div>

            </div>

            {/* Login Error */}
            {error && (
              <div
                className="alert alert-danger py-2 mb-3"
                role="alert"
              >
                {error}
              </div>
            )}

            {/* Login Options */}
            <div className="login-options">

              <label className="remember-option">

                <input type="checkbox" />

                <span>Remember me</span>

              </label>

              <a
                href="#"
                onClick={(e) => e.preventDefault()}
              >
                Forgot password?
              </a>

            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="login-button"
              disabled={loading}
            >

              <span>
                {loading
                  ? 'Signing in...'
                  : 'Sign in to workspace'}
              </span>

              {!loading && <ArrowRight size={18} />}

            </button>

          </form>

          <div className="login-divider">
            <span>SECURE ACCESS</span>
          </div>

          <p className="login-help">
            Having trouble accessing your account?

            <a href="mailto:support@example.com">
              {' '}Contact support
            </a>
          </p>

        </div>

        <div className="login-bottom">
          <span>StaffSync HR Management</span>
          <span>Privacy · Terms</span>
        </div>

      </section>

    </main>
  );
}

export default Login;
