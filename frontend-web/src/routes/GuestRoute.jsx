import { Loader2 } from 'lucide-react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Prevents already authenticated users from viewing guest-only auth screens.
 */
export default function GuestRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-gradient-to-br from-sky-100/75 via-white to-emerald-100/75">
        <div className="glass-card flex items-center gap-3 px-6 py-4 text-sm font-medium text-slate-600">
          <Loader2 className="h-5 w-5 animate-spin text-sky-500" aria-hidden="true" />
          Checking your CeylonGig session...
        </div>
      </div>
    );
  }

  const redirectTo = location.state?.from?.pathname || '/';
  return isAuthenticated ? <Navigate to={redirectTo} replace /> : children;
}
