import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Loader2, Mail } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import AuthSplitLayout from '../../../components/layout/AuthSplitLayout';
import AlertBanner from '../../../components/ui/AlertBanner';
import PasswordInput from '../../../components/ui/PasswordInput';
import { extractApiError } from '../../../utils/apiError';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [needsVerification, setNeedsVerification] = useState(false);
  const [loading, setLoading] = useState(false);

  const successMessage = location.state?.message || '';
  const redirectPath = location.state?.from?.pathname || '/';

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
    setNeedsVerification(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setNeedsVerification(false);

    try {
      await login(formData);
      navigate(redirectPath, { replace: true });
    } catch (err) {
      const msg = extractApiError(err, 'Invalid email or password. Please try again.');
      setError(msg);
      if (err.response?.status === 403 && msg.toLowerCase().includes('verify')) {
        setNeedsVerification(true);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthSplitLayout
      showAuthTabs
      activeTab="login"
      title="Welcome Back"
      subtitle="Sign in to manage your gigs, orders & messages."
      heroEyebrow="Sri Lanka's Modern Freelance Hub"
      heroTitle="Hire top talent or turn your skills into income."
      heroSubtitle="Connect directly with verified designers, developers, and creators across Sri Lanka with real-time chat & secure payments."
    >
      <AlertBanner type="success" message={successMessage} className="mb-4" />

      <AlertBanner type="error" message={error} className="mb-4">
        {needsVerification && (
          <button
            type="button"
            onClick={() => navigate('/verify-otp', { state: { email: formData.email } })}
            className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:underline"
          >
            Verify Email Now <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </AlertBanner>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="login-email" className="mb-1.5 block text-sm font-medium text-slate-700">
            Email
          </label>
          <div className="relative">
            <Mail
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="login-email"
              type="email"
              name="email"
              required
              autoComplete="username"
              spellCheck={false}
              autoCapitalize="none"
              enterKeyHint="next"
              value={formData.email}
              onChange={handleChange}
              placeholder="name@example.com"
              className="glass-input pl-10"
            />
          </div>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="login-password" className="text-sm font-medium text-slate-700">
              Password
            </label>
            <Link
              to="/forgot-password"
              className="text-xs font-semibold text-sky-600 hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <PasswordInput
            id="login-password"
            name="password"
            required
            autoComplete="current-password"
            enterKeyHint="done"
            value={formData.password}
            onChange={handleChange}
          />
        </div>

        <button type="submit" disabled={loading} className="glass-btn-primary mt-2 w-full">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : 'Sign In'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        Don&apos;t have an account?{' '}
        <Link to="/register" className="font-semibold text-sky-600 hover:underline">
          Create one
        </Link>
      </p>
    </AuthSplitLayout>
  );
}
