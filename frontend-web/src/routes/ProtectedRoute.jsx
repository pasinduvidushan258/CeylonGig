import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <div className="py-20 text-center text-slate-500">Loading...</div>;
  }

  return isAuthenticated ? children : <Navigate to="/login" replace />;
}