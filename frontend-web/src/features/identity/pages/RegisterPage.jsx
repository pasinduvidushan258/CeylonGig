import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Loader2, Mail, User } from 'lucide-react';
import { authApi } from '../services/authApi';
import AuthSplitLayout from '../../../components/layout/AuthSplitLayout';
import AlertBanner from '../../../components/ui/AlertBanner';
import PasswordInput from '../../../components/ui/PasswordInput';
import { extractApiError } from '../../../utils/apiError';

export default function RegisterPage() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await authApi.register(formData);
      navigate('/verify-otp', { state: { email: formData.email.trim().toLowerCase() } });
    } catch (err) {
      setError(extractApiError(err, 'Registration failed. Please check your details.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthSplitLayout
      showAuthTabs
      activeTab="register"
      title="Create Your Account"
      subtitle="Join CeylonGig and start hiring or freelancing in seconds."
      heroEyebrow="Sri Lanka's Modern Freelance Hub"
      heroTitle="Launch your freelance career across Sri Lanka."
      heroSubtitle="Showcase your skills, send custom offers, and manage orders safely from one unified workspace."
    >
      <AlertBanner type="error" message={error} className="mb-4" />

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="register-full-name" className="mb-1.5 block text-sm font-medium text-slate-700">
            Full Name
          </label>
          <div className="relative">
            <User
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="register-full-name"
              type="text"
              name="fullName"
              required
              minLength={2}
              maxLength={100}
              autoComplete="name"
              enterKeyHint="next"
              value={formData.fullName}
              onChange={handleChange}
              placeholder="Pasindu Weerasingha"
              className="glass-input pl-10"
            />
          </div>
        </div>

        <div>
          <label htmlFor="register-email" className="mb-1.5 block text-sm font-medium text-slate-700">
            Email
          </label>
          <div className="relative">
            <Mail
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="register-email"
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
          <label htmlFor="register-password" className="mb-1.5 block text-sm font-medium text-slate-700">
            Password
          </label>
          <PasswordInput
            id="register-password"
            name="password"
            required
            minLength={6}
            maxLength={72}
            autoComplete="new-password"
            enterKeyHint="done"
            placeholder="6 to 72 characters"
            value={formData.password}
            onChange={handleChange}
          />
        </div>

        <button type="submit" disabled={loading} className="glass-btn-primary mt-2 w-full">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : 'Register & Send OTP'}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-slate-500">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-sky-600 hover:underline">
          Sign in
        </Link>
      </p>
    </AuthSplitLayout>
  );
}
