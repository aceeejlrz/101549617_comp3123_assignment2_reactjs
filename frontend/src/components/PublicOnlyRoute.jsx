import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/** Login and signup are only for guests; logged-in users go straight to the employee list. */
export default function PublicOnlyRoute() {
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) {
    return <Navigate to="/employees" replace />;
  }
  return <Outlet />;
}
