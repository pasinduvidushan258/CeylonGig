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
import NotFoundPage from '../components/ui/NotFoundPage';
import GuestRoute from './GuestRoute';
import ProtectedRoute from './ProtectedRoute';
import MessagesPage from '../features/workspace/pages/MessagesPage';

export default function AppRoutes() {
  return (
    <Routes>
      <Route
        path="/login"
        element={
          <GuestRoute>
            <LoginPage />
          </GuestRoute>
        }
      />
      <Route
        path="/register"
        element={
          <GuestRoute>
            <RegisterPage />
          </GuestRoute>
        }
      />
      <Route
        path="/verify-otp"
        element={
          <GuestRoute>
            <VerifyOtpPage />
          </GuestRoute>
        }
      />
      <Route
        path="/forgot-password"
        element={
          <GuestRoute>
            <ForgotPasswordPage />
          </GuestRoute>
        }
      />
      <Route
        path="/reset-password"
        element={
          <GuestRoute>
            <ResetPasswordPage />
          </GuestRoute>
        }
      />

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

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}