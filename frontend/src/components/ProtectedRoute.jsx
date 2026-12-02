import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Wraps pages that need a logged-in user. Without a session the user is redirected to /login
 * (the requested page is remembered so they can return to it after logging in). Because this
 * check runs on every render, pages stay unreachable with the browser's Back button after logout.
 */
export default function ProtectedRoute() {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  return <Outlet />;
}
