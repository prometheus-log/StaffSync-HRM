
import { useEffect, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Menu, Bell, ArrowLeft } from 'lucide-react';

import { useAuth } from '../context/useAuth.js';
import ThemeToggle from '../components/common/ThemeToggle.jsx';
import Sidebar from './Sidebar.jsx';

import './DashboardLayout.css';

const roleLabels = {
  HIRING_MANAGER: 'HR Administrator',
  EMPLOYEE: 'Employee',
  TEAM_MANAGER: 'Manager',
};

function DashboardLayout({ previousPath }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Close mobile navigation when switching to a desktop viewport.
  useEffect(() => {
    const mediaQuery = window.matchMedia('(min-width: 768px)');

    const handleViewportChange = (event) => {
      if (event.matches) {
        setMobileSidebarOpen(false);
      }
    };

    mediaQuery.addEventListener('change', handleViewportChange);

    return () => {
      mediaQuery.removeEventListener('change', handleViewportChange);
    };
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const displayName = user?.name || user?.fullName || 'StaffSync User';
  const roleLabel = roleLabels[user?.role] || 'Team Member';

  const userInitial = displayName.trim().charAt(0).toUpperCase() || 'S';
  const rolePaths = {
    HIRING_MANAGER: ['/hr/dashboard', '/hr/attendance'],
    EMPLOYEE: ['/employee/dashboard', '/employee/attendance'],
    TEAM_MANAGER: ['/manager/dashboard'],
  };
  const roleDefaultPath = rolePaths[user?.role]?.[0];
  const backTarget = rolePaths[user?.role]?.includes(previousPath)
    ? previousPath
    : roleDefaultPath;

  return (
    <div className="dashboard-layout d-flex">

      {/* Mobile Sidebar Overlay */}
      {mobileSidebarOpen && (
        <button
          type="button"
          className="dashboard-sidebar-overlay"
          aria-label="Close navigation menu"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <Sidebar
        role={user?.role}
        collapsed={sidebarCollapsed}
        mobileOpen={mobileSidebarOpen}
        onToggle={() => setSidebarCollapsed((previous) => !previous)}
        onClose={() => setMobileSidebarOpen(false)}
        onLogout={handleLogout}
      />

      {/* Main Dashboard Area */}
      <div
        className={`dashboard-main flex-grow-1 d-flex flex-column ${
          sidebarCollapsed ? 'sidebar-is-collapsed' : ''
        }`}
      >

        {/* Topbar */}
        <header className="dashboard-topbar d-flex align-items-center justify-content-between px-3 px-md-4">

          <div className="d-flex align-items-center gap-3">

            {backTarget && backTarget !== location.pathname && (
              <button
                type="button"
                className="dashboard-back-button btn"
                aria-label="Go back"
                onClick={() => navigate(backTarget)}
              >
                <ArrowLeft size={19} />
              </button>
            )}

            {/* Mobile Menu Button */}
            <button
              type="button"
              className="dashboard-mobile-menu btn"
              aria-label="Open navigation menu"
              aria-expanded={mobileSidebarOpen}
              onClick={() => setMobileSidebarOpen(true)}
            >
              <Menu size={21} />
            </button>

            <div>
              <h1 className="dashboard-topbar-title mb-0">
                Dashboard
              </h1>
              <p className="dashboard-topbar-subtitle mb-0">
                Welcome back, {displayName.split(' ')[0]}
              </p>
            </div>

          </div>

          <div className="d-flex align-items-center gap-2 gap-md-3">

            <ThemeToggle />

            <button
              type="button"
              className="dashboard-icon-button btn"
              aria-label="Notifications"
              title="Notifications"
            >
              <Bell size={19} />
            </button>

            <div className="dashboard-user-info d-flex align-items-center gap-2">
              <div className="dashboard-user-avatar">
                {userInitial}
              </div>

              <div className="dashboard-user-details d-none d-sm-block">
                <p className="dashboard-user-name mb-0">
                  {displayName}
                </p>
                <span className="dashboard-user-role">
                  {roleLabel}
                </span>
              </div>
            </div>

          </div>
        </header>

        {/* Page Content */}
        <main className="dashboard-content flex-grow-1">
          <div className="dashboard-content-inner">
            <Outlet />
          </div>
        </main>

      </div>
    </div>
  );
}

export default DashboardLayout;
