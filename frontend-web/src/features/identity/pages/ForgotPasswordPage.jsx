import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, KeyRound, Loader2, Mail } from 'lucide-react';
import { authApi } from '../services/authApi';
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
    <div className="flex min-h-[75vh] items-center justify-center">
      <div className="glass-card w-full max-w-md p-8">
        {/* 2-Step Glass Indicator */}
        <div className="mb-6 flex items-center justify-center gap-2 text-xs font-semibold">
          <span className="rounded-full border border-sky-200 bg-sky-50/90 px-3 py-1 text-sky-700">
            1. Request OTP
          </span>
          <span className="h-px w-6 bg-slate-200" />
          <span className="rounded-full border border-slate-200/80 bg-white/60 px-3 py-1 text-slate-400">
            2. Reset Password
          </span>
        </div>

        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500/15 to-emerald-500/15 text-sky-600 ring-1 ring-sky-200/70">
            <KeyRound className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold text-slate-800">Forgot Password?</h1>
          <p className="mt-1 text-sm text-slate-500">
            Enter your verified email and we&apos;ll send a 6-digit reset OTP.
          </p>
        </div>

        <AlertBanner type="error" message={error} className="mb-4" />

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Email</label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError('');
                }}
                placeholder="you@example.com"
                className="glass-input pl-10"
              />
            </div>
          </div>

          <button type="submit" disabled={loading} className="glass-btn-primary w-full">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Send Reset OTP'}
          </button>
        </form>

        <div className="mt-6 flex items-center justify-between text-sm">
          <Link to="/login" className="inline-flex items-center gap-1 font-medium text-slate-600 hover:text-sky-600">
            <ArrowLeft className="h-4 w-4" />
            Back to Login
          </Link>
          <Link to="/reset-password" className="font-semibold text-sky-600 hover:underline">
            Already have OTP?
          </Link>
        </div>
      </div>
    </div>
  );
}
