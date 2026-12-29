
import { Link } from 'react-router-dom';
import {
  Building2,
  Users,
  ArrowRight,
  Sun,
  Moon,
  ShieldCheck
} from 'lucide-react';

import { useTheme } from '../../context/ThemeContext.jsx';
import './Register.css';

function Register() {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className = "register-wrapper">
    <main className="register-page">

      {/* Brand panel */}
      <section className="register-brand">

        <div className="register-brand-top">
          <div className="register-logo">S</div>
          <span>StaffSync</span>
        </div>

        <div className="register-brand-content">
          <p className="eyebrow">A BETTER WAY TO WORK</p>

          <h1>
            Build a workplace
            <br />
            that moves
            <br />
            <span>forward.</span>
          </h1>

          <p className="register-description">
            Bring your people, processes and progress
            together in one workspace designed
            to make work better.
          </p>

          <div className="register-highlight">
            <ShieldCheck size={19} />
            <span>One workspace. Better collaboration.</span>
          </div>
        </div>

        <div className="register-brand-footer">
          BUILT FOR PEOPLE, DESIGNED FOR WORK.
          <span>© 2026 StaffSync</span>
        </div>

      </section>

      {/* Registration options */}
      <section className="register-main">

        <div className="register-topbar">
          <span className="mobile-brand">StaffSync</span>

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

        <div className="register-content">

          <div className="register-heading">
            <p className="eyebrow">GET STARTED WITH STAFFSYNC</p>
            <h2>Create your workspace.</h2>
            <p>
              Choose how you'd like to get started
              with StaffSync.
            </p>
          </div>

          <div className="registration-options">

            <Link
              to="/register/organization"
              className="registration-option"
            >
              <div className="option-icon">
                <Building2 size={23} />
              </div>

              <div className="option-details">
                <h3>Create an organization</h3>
                <p>
                  Set up a new company workspace
                  and manage your organization.
                </p>
              </div>

              <ArrowRight className="option-arrow" size={20} />
            </Link>

            <Link
              to="/register/employee"
              className="registration-option"
            >
              <div className="option-icon">
                <Users size={23} />
              </div>

              <div className="option-details">
                <h3>Join an organization</h3>
                <p>
                  Register with your company's
                  unique organization code.
                </p>
              </div>

              <ArrowRight className="option-arrow" size={20} />
            </Link>

          </div>

          <div className="register-login-link">
            Already have an account?
            <Link to="/login"> Sign in instead</Link>
          </div>

        </div>

        <div className="register-bottom">
          <span>StaffSync HR Management</span>
          <span>Privacy · Terms</span>
        </div>

      </section>

    </main>
    </div>
  );
}

export default Register;
