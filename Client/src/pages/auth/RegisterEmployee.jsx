
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  UserPlus,
  ArrowLeft,
  ArrowRight,
  Sun,
  Moon,
  Eye,
  EyeOff,
  ShieldCheck,
} from 'lucide-react';

import { useTheme } from '../../context/useTheme.js';
import { registerEmployee } from '../../services/authService.js';
import './RegisterEmployee.css';

function RegisterEmployee() {
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [formData, setFormData] = useState({
    fullName: '',
    workEmail: '',
    companyCode: '',
    password: '',
    confirmPassword: '',
  });

  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Handle form input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError('');
  };

  // Validate form and navigate to pending page
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.fullName.trim() ||
      !formData.workEmail.trim() ||
      !formData.companyCode.trim() ||
      !formData.password ||
      !formData.confirmPassword
    ) {
      setError('Please fill in all the required fields.');
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(formData.workEmail.trim())) {
      setError('Please enter a valid work email address.');
      return;
    }

    if (formData.password.length < 8) {
      setError('Password must contain at least 8 characters.');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await registerEmployee({
        name: formData.fullName.trim(),
        email: formData.workEmail.trim().toLowerCase(),
        password: formData.password,
        companyCode: formData.companyCode.trim().toUpperCase(),
      });

      navigate('/register/pending', {
        replace: true,
        state: { message: result.message },
      });
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          requestError.message ||
          'Unable to submit your registration request.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="register-employee-wrapper">
      <main className="register-employee-page row g-0">

        {/* Brand Panel */}
        <section className="register-employee-brand col-md-6 d-none d-md-flex flex-column justify-content-between">

          <div className="register-employee-brand-top d-flex align-items-center gap-3">
            <div className="register-employee-logo">S</div>
            <span>StaffSync</span>
          </div>

          <div className="register-employee-brand-content">
            <p className="eyebrow">
              GROW WITH YOUR ORGANIZATION
            </p>

            <h1>
              Your work.
              <br />
              Your people.
              <br />
              <span>One place.</span>
            </h1>

            <p className="register-employee-description">
              Join your organization's workspace and stay connected
              with your team, workplace updates and everyday progress.
            </p>

            <div className="register-employee-highlight d-inline-flex align-items-center gap-2">
              <ShieldCheck size={19} />
              <span>Secure access to your workplace.</span>
            </div>
          </div>

          <div className="register-employee-brand-footer d-flex justify-content-between gap-3">
            BUILT FOR PEOPLE, DESIGNED FOR WORK.
            <span>© 2026 StaffSync</span>
          </div>

        </section>

        {/* Form Panel */}
        <section className="register-employee-main col-12 col-md-6 d-flex flex-column align-items-center">

          {/* Top Navigation */}
          <div className="register-employee-topbar d-flex align-items-center justify-content-between w-100">

            <Link
              to="/register"
              className="register-employee-back d-inline-flex align-items-center gap-2"
            >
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

          {/* Registration Content */}
          <div className="register-employee-content w-100">

            <div className="register-employee-heading">

              <div className="register-employee-heading-icon d-flex align-items-center justify-content-center">
                <UserPlus size={22} />
              </div>

              <p className="eyebrow">
                JOIN YOUR WORKSPACE
              </p>

              <h2>Create your account.</h2>

              <p>
                Enter your details and your organization's company
                code to request access to StaffSync.
              </p>

            </div>

            <form
              onSubmit={handleSubmit}
              className="register-employee-form"
              noValidate
            >

              {/* Personal Details */}
              <div className="register-employee-section-heading d-flex align-items-center gap-3">
                <span>01</span>
                <h3>Personal details</h3>
              </div>

              <div className="register-employee-form-group">
                <label
                  className="form-label"
                  htmlFor="employeeFullName"
                >
                  Full name
                </label>

                <input
                  className="form-control"
                  id="employeeFullName"
                  type="text"
                  name="fullName"
                  placeholder="Enter your full name"
                  value={formData.fullName}
                  onChange={handleChange}
                  autoComplete="name"
                  required
                />
              </div>

              <div className="register-employee-form-group">
                <label
                  className="form-label"
                  htmlFor="employeeWorkEmail"
                >
                  Work email
                </label>

                <input
                  className="form-control"
                  id="employeeWorkEmail"
                  type="email"
                  name="workEmail"
                  placeholder="you@company.com"
                  value={formData.workEmail}
                  onChange={handleChange}
                  autoComplete="email"
                  required
                />
              </div>

              {/* Organization Details */}
              <div className="register-employee-section-heading account-section-heading d-flex align-items-center gap-3">
                <span>02</span>
                <h3>Organization details</h3>
              </div>

              <div className="register-employee-form-group">
                <label
                  className="form-label"
                  htmlFor="employeeCompanyCode"
                >
                  Company code
                </label>

                <input
                  className="form-control"
                  id="employeeCompanyCode"
                  type="text"
                  name="companyCode"
                  placeholder="Enter your company code"
                  value={formData.companyCode}
                  onChange={handleChange}
                  autoComplete="off"
                  autoCapitalize="characters"
                  required
                />

                <p className="register-employee-field-hint">
                  Ask your HR administrator for your organization's
                  company code.
                </p>
              </div>

              {/* Account Security */}
              <div className="register-employee-section-heading account-section-heading d-flex align-items-center gap-3">
                <span>03</span>
                <h3>Account security</h3>
              </div>

              <div className="register-employee-form-group">
                <label
                  className="form-label"
                  htmlFor="employeePassword"
                >
                  Password
                </label>

                <div className="register-employee-password-field">

                  <input
                    className="form-control"
                    id="employeePassword"
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    placeholder="Create a password"
                    value={formData.password}
                    onChange={handleChange}
                    autoComplete="new-password"
                    minLength={8}
                    required
                  />

                  <button
                    type="button"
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

              <div className="register-employee-form-group">
                <label
                  className="form-label"
                  htmlFor="employeeConfirmPassword"
                >
                  Confirm password
                </label>

                <div className="register-employee-password-field">

                  <input
                    className="form-control"
                    id="employeeConfirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    name="confirmPassword"
                    placeholder="Re-enter your password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    autoComplete="new-password"
                    minLength={8}
                    required
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword((prev) => !prev)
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

              {/* Form Feedback */}
              {error && (
                <p
                  className="register-employee-error"
                  role="alert"
                >
                  {error}
                </p>
              )}

              {/* Submit */}
              <button
                type="submit"
                className="register-employee-submit btn d-flex align-items-center justify-content-center gap-2"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Submitting request...' : 'Request registration'}
                <ArrowRight size={18} />
              </button>

            </form>

            <p className="register-employee-login-link">
              Already have an account?
              <Link to="/login"> Sign in</Link>
            </p>

            {/* Approval Information */}
            <div className="register-employee-approval d-flex align-items-start gap-2">
              <ShieldCheck size={17} />

              <p>
                Your registration request will require approval from
                your organization's administrator before you can access
                your account.
              </p>
            </div>

          </div>

          {/* Bottom Footer */}
          <div className="register-employee-bottom d-flex justify-content-between gap-3 w-100">
            <span>StaffSync HR Management</span>
            <span>Privacy · Terms</span>
          </div>

        </section>

      </main>
    </div>
  );
}

export default RegisterEmployee;
