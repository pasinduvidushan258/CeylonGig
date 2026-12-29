import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2, Mail, ShieldCheck } from 'lucide-react';
import { authApi } from '../services/authApi';
import AuthSplitLayout from '../../../components/layout/AuthSplitLayout';
import AlertBanner from '../../../components/ui/AlertBanner';
import PasswordInput from '../../../components/ui/PasswordInput';
import { extractApiError } from '../../../utils/apiError';

export default function ResetPasswordPage() {
  const location = useLocation();
  const navigate = useNavigate();

  const [email, setEmail] = useState(location.state?.email || '');
  const [otpCode, setOtpCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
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
    <AuthSplitLayout
      heroEyebrow="CeylonGig Security"
      heroTitle="Choose a strong new password."
      heroSubtitle="Updating your password rotates active refresh tokens so older sessions stay locked out."
      heroBadges={[
        { text: 'Refresh Token Rotation', dotClass: 'bg-emerald-300', position: 'top-left' },
        { text: 'BCrypt Salted Hash', dotClass: 'bg-sky-200', position: 'bottom-right' },
        { text: 'Instant Re-Login Ready', dotClass: 'bg-emerald-200', position: 'footer' },
      ]}
      headerBadge={
        <div className="flex items-center justify-between gap-3">
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500/15 to-emerald-500/15 text-emerald-600 ring-1 ring-emerald-200/70">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="flex items-center gap-2 text-xs font-semibold">
            <span className="rounded-full border border-emerald-200 bg-emerald-50/90 px-3 py-1 text-emerald-700">
              1. Request OTP
            </span>
            <span className="h-px w-4 bg-emerald-300" aria-hidden="true" />
            <span className="rounded-full border border-sky-200 bg-sky-50/90 px-3 py-1 text-sky-700">
              2. Reset
            </span>
          </div>
        </div>
      }
      title="Reset Your Password"
      subtitle="Enter the 6-digit OTP and choose a new password."
    >
      <AlertBanner type="info" message={info} className="mb-3" />
      <AlertBanner type="error" message={error} className="mb-3" />

      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label htmlFor="reset-email" className="mb-1 block text-xs font-medium text-slate-700">
            Email
          </label>
          <div className="relative">
            <Mail
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="reset-email"
              name="email"
              type="email"
              required
              autoComplete="username"
              spellCheck={false}
              autoCapitalize="none"
              enterKeyHint="next"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError('');
              }}
              placeholder="name@example.com"
              className="glass-input min-h-10 py-2 pl-10"
            />
          </div>
        </div>

        <div>
          <div className="mb-1 flex items-center justify-between">
            <label htmlFor="reset-otp" className="text-xs font-medium text-slate-700">
              6-Digit OTP
            </label>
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
            id="reset-otp"
            name="otpCode"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            enterKeyHint="next"
            pattern="\d{6}"
            required
            minLength={6}
            maxLength={6}
            value={otpCode}
            onChange={(e) => {
              setOtpCode(e.target.value.replace(/\D/g, ''));
              setError('');
            }}
            placeholder="123456"
            className="glass-input min-h-10 py-2 text-center text-base font-bold tracking-[0.45em]"
          />
        </div>

        <div>
          <label htmlFor="reset-new-password" className="mb-1 block text-xs font-medium text-slate-700">
            New Password
          </label>
          <PasswordInput
            id="reset-new-password"
            name="newPassword"
            required
            minLength={6}
            maxLength={72}
            autoComplete="new-password"
            enterKeyHint="next"
            placeholder="6 to 72 characters"
            className="min-h-10 py-2"
            value={newPassword}
            onChange={(e) => {
              setNewPassword(e.target.value);
              setError('');
            }}
          />
        </div>

        <div>
          <label htmlFor="reset-confirm-password" className="mb-1 block text-xs font-medium text-slate-700">
            Confirm Password
          </label>
          <PasswordInput
            id="reset-confirm-password"
            name="confirmPassword"
            required
            minLength={6}
            maxLength={72}
            autoComplete="new-password"
            enterKeyHint="done"
            placeholder="Re-enter new password"
            className="min-h-10 py-2"
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              setError('');
            }}
          />
        </div>

        <button
          type="submit"
          disabled={loading || otpCode.length !== 6}
          className="glass-btn-primary mt-1 min-h-11 w-full"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : 'Reset Password'}
        </button>
      </form>

      <p className="mt-4 text-center text-xs text-slate-500">
        <Link
          to="/login"
          className="inline-flex items-center gap-1 font-medium text-slate-600 hover:text-sky-600"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Login
        </Link>
      </p>
    </AuthSplitLayout>
  );
}
