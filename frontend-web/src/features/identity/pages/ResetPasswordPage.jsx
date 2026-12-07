import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, Loader2, Lock, Mail, ShieldCheck } from 'lucide-react';
import { authApi } from '../services/authApi';
import AlertBanner from '../../../components/ui/AlertBanner';
import { extractApiError } from '../../../utils/apiError';

export default function ResetPasswordPage() {
  const location = useLocation();
  const navigate = useNavigate();

  const [email, setEmail] = useState(location.state?.email || '');
  const [otpCode, setOtpCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState(location.state?.info || '');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(location.state?.email ? 60 : 0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');

    if (newPassword !== confirmPassword) {
      setError('New password and confirmation password do not match.');
      return;
    }

    setLoading(true);
    try {
      const res = await authApi.resetPassword({
        email: email.trim().toLowerCase(),
        otpCode,
        newPassword,
      });
      navigate('/login', {
        state: {
          message: res.data?.message || 'Password reset successfully! You can now log in.',
        },
      });
    } catch (err) {
      setError(extractApiError(err, 'Failed to reset password. Please check your OTP and try again.'));
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!email.trim()) {
      setError('Please enter your email first.');
      return;
    }

    setResending(true);
    setError('');
    setInfo('');

    try {
      const res = await authApi.forgotPassword(email.trim().toLowerCase());
      setInfo(res.data?.message || 'A new reset OTP has been sent if your account is eligible.');
      setCooldown(60);
    } catch (err) {
      setError(extractApiError(err, 'Could not resend password reset OTP.'));
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="flex min-h-[75vh] items-center justify-center">
      <div className="glass-card w-full max-w-md p-8">
        {/* 2-Step Glass Indicator */}
        <div className="mb-6 flex items-center justify-center gap-2 text-xs font-semibold">
          <span className="rounded-full border border-emerald-200 bg-emerald-50/90 px-3 py-1 text-emerald-700">
            1. Request OTP
          </span>
          <span className="h-px w-6 bg-emerald-300" />
          <span className="rounded-full border border-sky-200 bg-sky-50/90 px-3 py-1 text-sky-700">
            2. Reset Password
          </span>
        </div>

        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500/15 to-emerald-500/15 text-emerald-600 ring-1 ring-emerald-200/70">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold text-slate-800">Reset Your Password</h1>
          <p className="mt-1 text-sm text-slate-500">
            Enter the 6-digit OTP and choose a new password.
          </p>
        </div>

        <AlertBanner type="info" message={info} className="mb-4" />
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

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-sm font-medium text-slate-700">6-Digit OTP</label>
              <button
                type="button"
                disabled={resending || cooldown > 0}
                onClick={handleResend}
                className="text-xs font-semibold text-sky-600 hover:underline disabled:cursor-not-allowed disabled:opacity-50"
              >
                {resending ? 'Sending...' : cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend OTP'}
              </button>
            </div>
            <input
              type="text"
              inputMode="numeric"
              required
              minLength={6}
              maxLength={6}
              value={otpCode}
              onChange={(e) => {
                setOtpCode(e.target.value.replace(/\D/g, ''));
                setError('');
              }}
              placeholder="123456"
              className="glass-input py-2.5 text-center text-lg font-bold tracking-[0.45em]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">New Password</label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                maxLength={72}
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  setError('');
                }}
                placeholder="6 to 72 characters"
                className="glass-input pl-10 pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Confirm Password</label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type={showConfirm ? 'text' : 'password'}
                required
                minLength={6}
                maxLength={72}
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  setError('');
                }}
                placeholder="Re-enter new password"
                className="glass-input pl-10 pr-10"
              />
              <button
                type="button"
                onClick={() => setShowConfirm((prev) => !prev)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button type="submit" disabled={loading || otpCode.length !== 6} className="glass-btn-primary w-full">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Reset Password'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          <Link to="/login" className="inline-flex items-center gap-1 font-medium text-slate-600 hover:text-sky-600">
            <ArrowLeft className="h-4 w-4" />
            Back to Login
          </Link>
        </p>
      </div>
    </div>
  );
}
