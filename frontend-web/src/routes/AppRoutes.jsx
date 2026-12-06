import { Route, Routes } from 'react-router-dom';
import MainLayout from '../components/layout/MainLayout';
import PlaceholderPage from '../features/marketplace/pages/PlaceholderPage';
import ProtectedRoute from './ProtectedRoute';

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route
          path="/"
          element={
            <PlaceholderPage
              title="Welcome to CeylonGig"
              description="Find top Sri Lankan freelance talent for your next project."
            />
          }
        />
        <Route
          path="/categories"
          element={
            <PlaceholderPage
              title="Categories"
              description="Explore freelance services by category."
            />
          }
        />
        <Route
          path="/page-2"
          element={<PlaceholderPage title="Page 2" description="Coming soon." />}
        />
        <Route
          path="/page-3"
          element={<PlaceholderPage title="Page 3" description="Coming soon." />}
        />

        {/* Auth Routes */}
        <Route
          path="/login"
          element={<PlaceholderPage title="Login Page" description="Login form coming next." />}
        />
        <Route
          path="/register"
          element={
            <PlaceholderPage title="Register Page" description="Register form coming next." />
          }
        />

        {/* Protected Routes */}
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <PlaceholderPage title="My Profile" description="User profile settings." />
            </ProtectedRoute>
          }
        />
      </Route>
    </Routes>
  );
}