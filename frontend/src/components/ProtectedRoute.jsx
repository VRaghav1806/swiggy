import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LoadingSpinner } from './UiStates';

export function getHomePathForRole(role) {
  switch (role) {
    case 'STUDENT':
      return '/student/meal-plan';
    case 'RESTAURANT_OWNER':
      return '/restaurant/dashboard';
    case 'PICKUP_STAFF':
      return '/pickup/queue';
    case 'CAMPUS_ADMIN':
      return '/campus-admin';
    case 'SWIGGY_ADMIN':
      return '/swiggy-admin';
    default:
      return '/login';
  }
}

export default function ProtectedRoute({ allowedRoles, children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner label="Checking session..." />;
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={getHomePathForRole(user.role)} replace />;
  }
  return children;
}

