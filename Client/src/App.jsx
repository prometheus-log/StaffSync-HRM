
import {
  Routes,
  Route,
  Navigate,
  useLocation,
} from 'react-router-dom';

import { useRef, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';

import PageTransition from './components/common/PageTransition';

import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import CreateOrganization from './pages/auth/CreateOrganization';
import RegisterEmployee from './pages/auth/RegisterEmployee';
import RegistrationPending from './pages/auth/RegistrationPending';

import HRDashboard from './pages/hr/HRDashboard';
import EmployeeDashboard from './pages/employee/EmployeeDashboard';
import ManagerDashboard from './pages/manager/ManagerDashboard';

import './App.css';

function App() {
  const location = useLocation();

  const previousPath = useRef(location.pathname);

  const currentPath = location.pathname;
  const oldPath = previousPath.current;

  const isSubPage =
    currentPath === '/register/organization' ||
    currentPath === '/register/employee';

  const wasSubPage =
    oldPath === '/register/organization' ||
    oldPath === '/register/employee';

  const direction = isSubPage ? 1 : wasSubPage ? -1 : 1;

  // Update previous route after rendering
  useEffect(() => {
    previousPath.current = currentPath;
  }, [currentPath]);

  return (
    <div className="app">
      <AnimatePresence mode="wait" initial={false}>
        <PageTransition
          key={location.pathname}
          direction={direction}
        >
          <Routes location={location}>
            <Route path="/" element={<Navigate to="/login" replace />} />

            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route
              path="/register/organization"
              element={<CreateOrganization />}
            />
            <Route
              path="/register/employee"
              element={<RegisterEmployee />}
            />
            <Route
              path="/registration-pending"
              element={<RegistrationPending />}
            />

            <Route path="/hr/dashboard" element={<HRDashboard />} />
            <Route
              path="/employee/dashboard"
              element={<EmployeeDashboard />}
            />
            <Route
              path="/manager/dashboard"
              element={<ManagerDashboard />}
            />

            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </PageTransition>
      </AnimatePresence>
    </div>
  );
}

export default App;
