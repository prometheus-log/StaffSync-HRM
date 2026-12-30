
import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  ArrowLeft,
  ArrowRight,
  Sun,
  Moon,
  Eye,
  EyeOff,
  ShieldCheck,
} from 'lucide-react';

import { useTheme } from '../../context/useTheme.js';
import { registerOrganization } from '../../services/authService.js';
import './CreateOrganization.css';

function CreateOrganization() {
  const { theme, toggleTheme } = useTheme();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [formData, setFormData] = useState({
    organizationName: '',
    organizationEmail: '',
    industry: '',
    companySize: '',
    fullName: '',
    workEmail: '',
    password: '',
    confirmPassword: '',
    startTime: '',
    endTime: '',
  });

  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [companyCode, setCompanyCode] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError('');
    setMessage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (formData.password.length < 8) {
      setError('Password must contain at least 8 characters.');
      return;
    }

    if (formData.startTime >= formData.endTime) {
      setError('Workday end time must be later than its start time.');
      return;
    }

    setIsSubmitting(true);
    setError('');
    setMessage('');

    try {
      const result = await registerOrganization({
        name: formData.fullName.trim(),
        companyName: formData.organizationName.trim(),
        email: formData.workEmail.trim().toLowerCase(),
        password: formData.password,
        workingHours: {
          startTime: formData.startTime,
          endTime: formData.endTime,
        },
      });

      setCompanyCode(result.organization.companyCode);
      setMessage(result.message || 'Organization created successfully.');
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          requestError.message ||
          'Unable to create the organization.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="create-org-wrapper">
      <main className="create-org-page">

        {/* Brand Panel */}
        <section className="create-org-brand d-flex flex-column justify-content-between">

          <div className="create-org-brand-top d-flex align-items-center gap-3">
            <div className="create-org-logo">S</div>
            <span>StaffSync</span>
          </div>

          <div className="create-org-brand-content">
            <p className="eyebrow">YOUR WORKSPACE STARTS HERE</p>

            <h1>
              Bring your
              <br />
              people
              <br />
              <span>together.</span>
            </h1>

            <p className="create-org-description">
              Create your organization workspace and build a better
              way to manage your people, processes and progress.
            </p>

            <div className="create-org-highlight d-inline-flex align-items-center gap-2">
              <ShieldCheck size={19} />
              <span>Your organization. Your workspace.</span>
            </div>
          </div>

          <div className="create-org-brand-footer d-flex justify-content-between gap-3">
            BUILT FOR PEOPLE, DESIGNED FOR WORK.
            <span>© 2026 StaffSync</span>
          </div>

        </section>

        {/* Form Panel */}
        <section className="create-org-main d-flex flex-column align-items-center">

          <div className="create-org-topbar d-flex align-items-center justify-content-between w-100">
            <Link to="/register" className="create-org-back d-inline-flex align-items-center gap-2">
              <ArrowLeft size={17} />
              Back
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

          <div className="create-org-content w-100">

            <div className="create-org-heading">
              <div className="create-org-heading-icon d-flex align-items-center justify-content-center">
                <Building2 size={22} />
              </div>

              <p className="eyebrow">GET STARTED</p>

              <h2>Create your organization.</h2>

              <p>
                Set up your company workspace and create your
                administrator account.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="create-org-form">

              {/* Organization Details */}
              <div className="form-section-heading d-flex align-items-center gap-3">
                <span>01</span>
                <h3>Organization details</h3>
              </div>

              <div className="org-form-group">
                <label className="form-label" htmlFor="organizationName">
                  Organization name
                </label>

                <input
                  className="form-control"
                  id="organizationName"
                  type="text"
                  name="organizationName"
                  placeholder="e.g. Acme Technologies"
                  value={formData.organizationName}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="org-form-group">
                <label className="form-label" htmlFor="organizationEmail">
                  Organization email
                </label>

                <input
                  className="form-control"
                  id="organizationEmail"
                  type="email"
                  name="organizationEmail"
                  placeholder="contact@company.com"
                  value={formData.organizationEmail}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="org-form-row row g-3">
                <div className="org-form-group col-12 col-sm-6 mb-0">
                  <label className="form-label" htmlFor="startTime">
                    Workday starts
                  </label>
                  <input
                    className="form-control"
                    id="startTime"
                    type="time"
                    name="startTime"
                    value={formData.startTime}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="org-form-group col-12 col-sm-6 mb-0">
                  <label className="form-label" htmlFor="endTime">
                    Workday ends
                  </label>
                  <input
                    className="form-control"
                    id="endTime"
                    type="time"
                    name="endTime"
                    value={formData.endTime}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="org-form-row row g-3">

                <div className="org-form-group col-12 col-sm-6 mb-0">
                  <label className="form-label" htmlFor="industry">
                    Industry
                  </label>

                  <select
                    className="form-select"
                    id="industry"
                    name="industry"
                    value={formData.industry}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select industry</option>
                    <option value="IT & Technology">IT & Technology</option>
                    <option value="Education">Education</option>
                    <option value="Healthcare">Healthcare</option>
                    <option value="Finance">Finance</option>
                    <option value="Manufacturing">Manufacturing</option>
                    <option value="Retail">Retail</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="org-form-group col-12 col-sm-6 mb-0">
                  <label className="form-label" htmlFor="companySize">
                    Company size
                  </label>

                  <select
                    className="form-select"
                    id="companySize"
                    name="companySize"
                    value={formData.companySize}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select size</option>
                    <option value="1-10">1-10 employees</option>
                    <option value="11-50">11-50 employees</option>
                    <option value="51-200">51-200 employees</option>
                    <option value="201-500">201-500 employees</option>
                    <option value="501+">501+ employees</option>
                  </select>
                </div>

              </div>

              {/* Account Details */}
              <div className="form-section-heading account-section-heading d-flex align-items-center gap-3">
                <span>02</span>
                <h3>Your administrator account</h3>
              </div>

              <div className="org-form-group">
                <label className="form-label" htmlFor="fullName">
                  Full name
                </label>

                <input
                  className="form-control"
                  id="fullName"
                  type="text"
                  name="fullName"
                  placeholder="Enter your full name"
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="org-form-group">
                <label className="form-label" htmlFor="workEmail">
                  Work email
                </label>

                <input
                  className="form-control"
                  id="workEmail"
                  type="email"
                  name="workEmail"
                  placeholder="you@company.com"
                  value={formData.workEmail}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="org-form-group">
                <label className="form-label" htmlFor="password">
                  Password
                </label>

                <div className="org-password-field">
                  <input
                    className="form-control"
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    placeholder="Create a password"
                    value={formData.password}
                    onChange={handleChange}
                    minLength={8}
                    required
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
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

              <div className="org-form-group">
                <label className="form-label" htmlFor="confirmPassword">
                  Confirm password
                </label>

                <div className="org-password-field">
                  <input
                    className="form-control"
                    id="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    name="confirmPassword"
                    placeholder="Re-enter your password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    minLength={8}
                    required
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                    aria-label="Toggle confirm password visibility"
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
              </div>

              {error && (
                <p className="org-form-error">{error}</p>
              )}

              {message && (
                <p className="org-form-success">{message}</p>
              )}
              {companyCode && (
                <p className="org-form-success" role="status">
                  Share this company code with employees: <strong>{companyCode}</strong>
                </p>
              )}

              <button
                type="submit"
                className="create-org-submit btn"
                disabled={isSubmitting || Boolean(companyCode)}
              >
                {isSubmitting ? 'Creating organization...' : 'Create organization'}
                <ArrowRight size={18} />
              </button>

            </form>

            <p className="create-org-login-link">
              Already have an account?
              <Link to="/login"> Sign in</Link>
            </p>

          </div>

          <div className="create-org-bottom d-flex justify-content-between gap-3 w-100">
            <span>StaffSync HR Management</span>
            <span>Privacy · Terms</span>
          </div>

        </section>

      </main>
    </div>
  );
}

export default CreateOrganization;
