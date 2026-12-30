
import {
  Routes,
  Route,
  Navigate,
  useLocation,
} from 'react-router-dom';

import { useRef, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';

import PageTransition from './components/common/PageTransition';
import ProtectedRoute from './components/common/ProtectedRoute';
import PublicRoute from './components/common/PublicRoute';

import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import CreateOrganization from './pages/auth/CreateOrganization';
import RegisterEmployee from './pages/auth/RegisterEmployee';
import RegistrationPending from './pages/auth/RegistrationPending';

import HRDashboard from './pages/hr/HRDashboard';
import HRAttendance from './pages/hr/Attendance';
import EmployeeDashboard from './pages/employee/EmployeeDashboard';
import EmployeeAttendance from './pages/employee/Attendance';
import ManagerDashboard from './pages/manager/ManagerDashboard';

import DashboardLayout from './layouts/DashboardLayout.jsx';

import './App.css';

function App() {
  const location = useLocation();

  // Track previous route for page transition direction
  const previousPath = useRef(location.pathname);

  const currentPath = location.pathname;
  // Keep the existing route-transition direction behavior.
  // eslint-disable-next-line react-hooks/refs
  const oldPath = previousPath.current;

  const registrationSubPages = [
    '/register/organization',
    '/register/employee',
  ];

  const isSubPage = registrationSubPages.includes(currentPath);
  const wasSubPage = registrationSubPages.includes(oldPath);

  const direction = isSubPage ? 1 : wasSubPage ? -1 : 1;

  useEffect(() => {
    previousPath.current = currentPath;
  }, [currentPath]);

  return (
    <div className="app">
      <AnimatePresence mode="wait" initial={false}>
        <PageTransition key={location.pathname} direction={direction}>
          <Routes location={location}>
            {/* Default Route */}
            <Route path="/" element={<Navigate to="/register" replace />} />

            {/* Public Routes */}
            <Route element={<PublicRoute />}>
              <Route path="/login" element={<Login />} />

              <Route path="/register" element={<Register />} />

              <Route
                path="/register/organization"
                element={<CreateOrganization />}
              />

              <Route path="/register/employee" element={<RegisterEmployee />} />

              <Route
                path="/register/pending"
                element={<RegistrationPending />}
              />
            </Route>

            {/* HR Dashboard */}
            <Route
              element={<ProtectedRoute allowedRoles={["HIRING_MANAGER"]} />}
            >
              <Route element={<DashboardLayout previousPath={oldPath} />}>
                <Route path="/hr/dashboard" element={<HRDashboard />} />
                <Route path="/hr/attendance" element={<HRAttendance />} />
              </Route>
            </Route>

            {/* Employee Dashboard */}
            <Route element={<ProtectedRoute allowedRoles={["EMPLOYEE"]} />}>
              <Route element={<DashboardLayout previousPath={oldPath} />}>
                <Route
                  path="/employee/dashboard"
                  element={<EmployeeDashboard />}
                />
                <Route
                  path="/employee/attendance"
                  element={<EmployeeAttendance />}
                />
              </Route>
            </Route>

            {/* Manager Dashboard */}
            <Route element={<ProtectedRoute allowedRoles={["TEAM_MANAGER"]} />}>
              <Route element={<DashboardLayout previousPath={oldPath} />}>
                <Route
                  path="/manager/dashboard"
                  element={<ManagerDashboard />}
                />
              </Route>
            </Route>

            {/* Unknown Routes */}
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </PageTransition>
      </AnimatePresence>
    </div>
  );
}

export default App;
