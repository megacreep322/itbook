import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../store/auth.js';
export function RequireRole({ role }) {
  const current = useAuth((state) => state.user?.role);
  return current === role ? <Outlet /> : <Navigate to="/" replace />;
}
