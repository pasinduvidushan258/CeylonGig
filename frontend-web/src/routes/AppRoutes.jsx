import { Route, Routes } from 'react-router-dom';
import MainLayout from '../components/layout/MainLayout';
import LoginPage from '../features/identity/pages/LoginPage';
import RegisterPage from '../features/identity/pages/RegisterPage';
import VerifyOtpPage from '../features/identity/pages/VerifyOtpPage';
import ForgotPasswordPage from '../features/identity/pages/ForgotPasswordPage';
import ResetPasswordPage from '../features/identity/pages/ResetPasswordPage';
import ProfilePage from '../features/identity/pages/ProfilePage';
import PublicProfilePage from '../features/identity/pages/PublicProfilePage';
import PlaceholderPage from '../features/marketplace/pages/PlaceholderPage';
import ProtectedRoute from './ProtectedRoute';
import MessagesPage from '../features/workspace/pages/MessagesPage';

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
          path="/messages"
          element={
            <ProtectedRoute>
              <MessagesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/messages/:conversationId"
          element={
            <ProtectedRoute>
              <MessagesPage />
            </ProtectedRoute>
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

        {/* Real Auth Pages */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/verify-otp" element={<VerifyOtpPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/users/:userId" element={<PublicProfilePage />} />

        {/* Protected Routes */}
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />
      </Route>
    </Routes>
  );
}