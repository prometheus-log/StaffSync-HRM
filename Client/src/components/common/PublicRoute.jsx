
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/useAuth.js';

function PublicRoute() {
  const { isAuthenticated, user } = useAuth();

  if (isAuthenticated) {
    switch (user?.role) {
      case 'HIRING_MANAGER':
        return <Navigate to="/hr/attendance" replace />;

      case 'EMPLOYEE':
        return <Navigate to="/employee/attendance" replace />;

      case 'TEAM_MANAGER':
        return <Navigate to="/manager/dashboard" replace />;

      default:
        return <Navigate to="/login" replace />;
    }
  }

  return <Outlet />;
}

export default PublicRoute;
