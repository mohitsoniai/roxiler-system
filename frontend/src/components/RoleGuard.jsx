import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { ROLE_HOME_ROUTES } from '../utils/formatters';

export default function RoleGuard({ allowedRoles }) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    const fallbackRoute = ROLE_HOME_ROUTES[user.role] || '/login';
    return <Navigate to={fallbackRoute} replace />;
  }

  return <Outlet />;
}
