import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, KeyRound, Loader2, Mail } from 'lucide-react';
import { authApi } from '../services/authApi';
import AuthSplitLayout from '../../../components/layout/AuthSplitLayout';
import AlertBanner from '../../../components/ui/AlertBanner';
import { extractApiError } from '../../../utils/apiError';

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const normalizedEmail = email.trim().toLowerCase();
    try {
      const res = await authApi.forgotPassword(normalizedEmail);
      navigate('/reset-password', {
        state: {
          email: normalizedEmail,
          info: res.data?.message || 'If an account exists, a reset OTP has been sent to your email.',
        },
      });
    } catch (err) {
      setError(extractApiError(err, 'Could not process password reset request.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthSplitLayout
      heroEyebrow="CeylonGig Account Recovery"
      heroTitle="Recover access safely in two quick steps."
      heroSubtitle="Request a single-use 6-digit OTP to your verified email address and reset your password anytime."
      heroBadges={[
        { text: 'Single-Use Reset OTP', dotClass: 'bg-emerald-300', position: 'top-left' },
        { text: 'Encrypted Delivery', dotClass: 'bg-sky-200', position: 'bottom-right' },
        { text: 'No Account Lockout', dotClass: 'bg-emerald-200', position: 'footer' },
      ]}
      headerBadge={
        <div className="flex items-center justify-between gap-3">
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500/15 to-emerald-500/15 text-sky-600 ring-1 ring-sky-200/70">
            <KeyRound className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="flex items-center gap-2 text-xs font-semibold">
            <span className="rounded-full border border-sky-200 bg-sky-50/90 px-3 py-1 text-sky-700">
              1. Request OTP
            </span>
            <span className="h-px w-4 bg-slate-200" aria-hidden="true" />
            <span className="rounded-full border border-slate-200/80 bg-white/60 px-3 py-1 text-slate-400">
              2. Reset
            </span>
          </div>
        </div>
      }
      title="Forgot Password?"
      subtitle="Enter your verified email and we'll send a 6-digit reset OTP."
    >
      <AlertBanner type="error" message={error} className="mb-4" />

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="forgot-email" className="mb-1.5 block text-sm font-medium text-slate-700">
            Email
          </label>
          <div className="relative">
            <Mail
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="forgot-email"
              name="email"
              type="email"
              required
              autoComplete="username"
              spellCheck={false}
              autoCapitalize="none"
              enterKeyHint="done"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError('');
              }}
              placeholder="name@example.com"
              className="glass-input pl-10"
            />
          </div>
        </div>

        <button type="submit" disabled={loading} className="glass-btn-primary w-full">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : 'Send Reset OTP'}
        </button>
      </form>

      <div className="mt-6 flex items-center justify-between text-sm">
        <Link
          to="/login"
          className="inline-flex items-center gap-1 font-medium text-slate-600 hover:text-sky-600"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Login
        </Link>
        <Link to="/reset-password" className="font-semibold text-sky-600 hover:underline">
          Already have OTP?
        </Link>
      </div>
    </AuthSplitLayout>
  );
}
