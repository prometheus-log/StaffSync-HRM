
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

function ProtectedRoute({ allowedRoles = [] }) {
  const { isAuthenticated, user } = useAuth();

  // No active session
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // User does not have permission for this route
  if (
    allowedRoles.length > 0 &&
    !allowedRoles.includes(user?.role)
  ) {
    // Redirect to the user's own dashboard
    switch (user?.role) {
      case 'HIRING_MANAGER':
        return <Navigate to="/hr/dashboard" replace />;

      case 'EMPLOYEE':
        return <Navigate to="/employee/dashboard" replace />;

      case 'MANAGER':
        return <Navigate to="/manager/dashboard" replace />;

      default:
        return <Navigate to="/login" replace />;
    }
  }

  return <Outlet />;
}

export default ProtectedRoute;
