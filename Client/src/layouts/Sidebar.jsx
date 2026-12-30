
import { NavLink } from 'react-router-dom';

import {
  LayoutDashboard,
  Users,
  CalendarDays,
  ClipboardList,
  Megaphone,
  GraduationCap,
  UserRound,
  Settings,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from 'lucide-react';

import './Sidebar.css';

const navigationByRole = {
  HIRING_MANAGER: [
    { label: 'Dashboard', icon: LayoutDashboard, path: '/hr/dashboard' },
    { label: 'Employees', icon: Users },
    { label: 'Leave Requests', icon: ClipboardList },
    { label: 'Attendance', icon: CalendarDays, path: '/hr/attendance' },
    { label: 'Announcements', icon: Megaphone },
    { label: 'Training', icon: GraduationCap },
    { label: 'Settings', icon: Settings },
  ],

  EMPLOYEE: [
    { label: 'Dashboard', icon: LayoutDashboard, path: '/employee/dashboard' },
    { label: 'My Profile', icon: UserRound },
    { label: 'My Attendance', icon: CalendarDays, path: '/employee/attendance' },
    { label: 'Leave Requests', icon: ClipboardList },
    { label: 'Announcements', icon: Megaphone },
    { label: 'Training', icon: GraduationCap },
  ],

  TEAM_MANAGER: [
    { label: 'Dashboard', icon: LayoutDashboard, path: '/manager/dashboard' },
    { label: 'My Team', icon: Users },
    { label: 'Leave Requests', icon: ClipboardList },
    { label: 'Attendance', icon: CalendarDays },
    { label: 'Announcements', icon: Megaphone },
    { label: 'Training', icon: GraduationCap },
  ],
};

function Sidebar({
  role,
  collapsed,
  mobileOpen,
  onToggle,
  onClose,
  onLogout,
}) {
  const navigationItems = navigationByRole[role] || [];

  return (
    <aside
      className={`dashboard-sidebar d-flex flex-column ${
        collapsed ? 'sidebar-collapsed' : ''
      } ${mobileOpen ? 'sidebar-mobile-open' : ''}`}
    >

      {/* Sidebar Brand */}
      <div className="sidebar-header d-flex align-items-center justify-content-between">

        <div className="sidebar-brand d-flex align-items-center gap-2">
          <div className="sidebar-brand-icon">
            S
          </div>

          {!collapsed && (
            <span className="sidebar-brand-name">
              Staff<span>Sync</span>
            </span>
          )}
        </div>

        {/* Desktop Collapse Button */}
        <button
          type="button"
          className="sidebar-collapse-button btn d-none d-md-flex"
          onClick={onToggle}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed
            ? <PanelLeftOpen size={19} />
            : <PanelLeftClose size={19} />
          }
        </button>

        {/* Mobile Close Button */}
        <button
          type="button"
          className="sidebar-mobile-close btn d-md-none"
          onClick={onClose}
          aria-label="Close sidebar"
        >
          <X size={21} />
        </button>

      </div>

      {/* Navigation */}
      <nav className="sidebar-navigation flex-grow-1">

        {!collapsed && (
          <p className="sidebar-section-label">
            WORKSPACE
          </p>
        )}

        <div className="sidebar-navigation-items d-flex flex-column gap-1">

          {navigationItems.map((item) => {
            const Icon = item.icon;

            if (item.path) {
              return (
                <NavLink
                  key={item.label}
                  to={item.path}
                  end
                  onClick={onClose}
                  title={collapsed ? item.label : undefined}
                  className={({ isActive }) =>
                    `sidebar-nav-item d-flex align-items-center ${
                      isActive ? 'active' : ''
                    }`
                  }
                >
                  <Icon size={19} strokeWidth={1.9} />

                  {!collapsed && (
                    <span>{item.label}</span>
                  )}
                </NavLink>
              );
            }

            return (
              <button
                key={item.label}
                type="button"
                className="sidebar-nav-item sidebar-nav-disabled d-flex align-items-center"
                disabled
                title={
                  collapsed
                    ? `${item.label} - Coming soon`
                    : 'Coming soon'
                }
              >
                <Icon size={19} strokeWidth={1.9} />

                {!collapsed && (
                  <>
                    <span>{item.label}</span>
                    <span className="sidebar-coming-soon ms-auto">
                      Soon
                    </span>
                  </>
                )}
              </button>
            );
          })}

        </div>
      </nav>

      {/* Sidebar Footer */}
      <div className="sidebar-footer">

        <button
          type="button"
          className="sidebar-nav-item sidebar-logout d-flex align-items-center w-100"
          onClick={onLogout}
          title={collapsed ? 'Logout' : undefined}
        >
          <LogOut size={19} strokeWidth={1.9} />

          {!collapsed && (
            <span>Logout</span>
          )}
        </button>

        {!collapsed && (
          <div className="sidebar-version text-center">
            StaffSync · V1.0
          </div>
        )}

      </div>

    </aside>
  );
}

export default Sidebar;
