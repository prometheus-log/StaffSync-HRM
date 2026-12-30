
import { Link, useLocation } from 'react-router-dom';
import {
  Clock3,
  ShieldCheck,
  CheckCircle2,
  LockKeyhole,
  ArrowRight,
  ArrowLeft,
  Sun,
  Moon,
  MailCheck,
} from 'lucide-react';

import { useTheme } from '../../context/useTheme.js';
import './RegistrationPending.css';

function RegistrationPending() {
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();

  return (
    <div className="registration-pending-wrapper">
      <main className="registration-pending-page row g-0">

        {/* Brand Panel */}
        <section className="registration-pending-brand col-md-6 d-none d-md-flex flex-column justify-content-between">

          <div className="registration-pending-brand-top d-flex align-items-center gap-3">
            <div className="registration-pending-logo">S</div>
            <span>StaffSync</span>
          </div>

          <div className="registration-pending-brand-content">
            <p className="eyebrow">
              YOUR WORKSPACE JOURNEY
            </p>

            <h1>
              Great teams.
              <br />
              Stronger
              <br />
              <span>connections.</span>
            </h1>

            <p className="registration-pending-description">
              Every great workplace starts with the right people.
              We're glad you're taking the first step to join your
              organization's StaffSync workspace.
            </p>

            <div className="registration-pending-highlight d-inline-flex align-items-center gap-2">
              <ShieldCheck size={19} />
              <span>Your workplace access is protected.</span>
            </div>
          </div>

          <div className="registration-pending-brand-footer d-flex justify-content-between gap-3">
            BUILT FOR PEOPLE, DESIGNED FOR WORK.
            <span>© 2026 StaffSync</span>
          </div>

        </section>

        {/* Main Content Panel */}
        <section className="registration-pending-main col-12 col-md-6 d-flex flex-column align-items-center">

          {/* Top Navigation */}
          <div className="registration-pending-topbar d-flex align-items-center justify-content-between w-100">

            <Link
              to="/register"
              className="registration-pending-back d-inline-flex align-items-center gap-2"
            >
              <ArrowLeft size={17} />
              Back to registration
            </Link>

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

          {/* Pending Content */}
          <div className="registration-pending-content w-100">

            <div className="registration-pending-status-icon d-flex align-items-center justify-content-center">
              <Clock3 size={30} />
            </div>

            <p className="eyebrow">
              REGISTRATION STATUS
            </p>

            <div className="registration-pending-heading">
              <h2>Your request is pending.</h2>

              <p>
                {location.state?.message ||
                  "Thanks for registering with StaffSync. Your request is waiting for approval from your organization's HR/Admin team."}
              </p>
            </div>

            {/* Status Card */}
            <div className="registration-pending-card">

              <div className="registration-pending-card-header d-flex align-items-center justify-content-between gap-2">
                <span>Application progress</span>

                <span className="registration-pending-badge d-inline-flex align-items-center gap-2">
                  <span className="registration-pending-badge-dot" />
                  Pending review
                </span>
              </div>

              <div className="registration-pending-steps">

                <div className="registration-pending-step d-flex align-items-start gap-3">
                  <div className="registration-pending-step-icon completed">
                    <CheckCircle2 size={19} />
                  </div>

                  <div className="registration-pending-step-content">
                    <h3>Registration details submitted</h3>
                    <p>Your registration information has been entered.</p>
                  </div>
                </div>

                <div className="registration-pending-step d-flex align-items-start gap-3">
                  <div className="registration-pending-step-icon waiting">
                    <Clock3 size={19} />
                  </div>

                  <div className="registration-pending-step-content">
                    <h3>Waiting for HR/Admin approval</h3>
                    <p>Your organization needs to review your request.</p>
                  </div>
                </div>

                <div className="registration-pending-step d-flex align-items-start gap-3">
                  <div className="registration-pending-step-icon upcoming">
                    <LockKeyhole size={18} />
                  </div>

                  <div className="registration-pending-step-content">
                    <h3>Access your employee account</h3>
                    <p>You'll be able to sign in once your account is approved.</p>
                  </div>
                </div>

              </div>
            </div>

            {/* Information Box */}
            <div className="registration-pending-info d-flex align-items-start gap-3">
              <MailCheck size={20} />

              <div>
                <h3>What's next?</h3>
                <p>
                  Your organization's HR/Admin team will review
                  your registration. Please contact them if you
                  need an update about your request.
                </p>
              </div>
            </div>

            {/* Login Action */}
            <Link
              to="/login"
              className="registration-pending-login btn d-flex align-items-center justify-content-center gap-2"
            >
              Go to login
              <ArrowRight size={18} />
            </Link>

            <p className="registration-pending-login-note">
              You can sign in after your registration has been approved.
            </p>

          </div>

          {/* Bottom Footer */}
          <div className="registration-pending-bottom d-flex justify-content-between gap-3 w-100">
            <span>StaffSync HR Management</span>
            <span>Privacy · Terms</span>
          </div>

        </section>

      </main>
    </div>
  );
}

export default RegistrationPending;
