import { Loader2 } from 'lucide-react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-[55vh] items-center justify-center">
        <div className="glass-card flex items-center gap-3 px-6 py-4 text-sm font-medium text-slate-600">
          <Loader2 className="h-5 w-5 animate-spin text-sky-500" />
          Loading your CeylonGig session...
        </div>
      </div>
    );
  }

  return isAuthenticated ? (
    children
  ) : (
    <Navigate to="/login" state={{ from: location }} replace />
  );
}
