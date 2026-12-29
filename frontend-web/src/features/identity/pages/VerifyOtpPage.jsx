import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Loader2, ShieldCheck } from 'lucide-react';
import { authApi } from '../services/authApi';
import AuthSplitLayout from '../../../components/layout/AuthSplitLayout';
import AlertBanner from '../../../components/ui/AlertBanner';
import { extractApiError } from '../../../utils/apiError';

export default function VerifyOtpPage() {
  const location = useLocation();
  const navigate = useNavigate();

  const [email, setEmail] = useState(location.state?.email || '');
  const [otpCode, setOtpCode] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleVerify = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setInfo('');

    try {
      await authApi.verifyOtp({ email: email.trim(), otpCode });
      navigate('/login', {
        state: { message: 'Email verified successfully! You can now log in.' },
      });
    } catch (err) {
      setError(extractApiError(err, 'Invalid or expired OTP. Please try again.'));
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
      await authApi.resendOtp({ email: email.trim() });
      setInfo('A new 6-digit OTP has been sent to your email.');
      setCooldown(60);
    } catch (err) {
      setError(extractApiError(err, 'Could not resend OTP.'));
    } finally {
      setResending(false);
    }
  };

  return (
    <AuthSplitLayout
      heroEyebrow="CeylonGig Identity Shield"
      heroTitle="Verify once and unlock your full workspace."
      heroSubtitle="Every new CeylonGig account is verified via a time-limited 6-digit email OTP before access is granted."
      heroBadges={[
        { text: '6-Digit Email OTP', dotClass: 'bg-emerald-300', position: 'top-left' },
        { text: '10-Min Expiry Guard', dotClass: 'bg-sky-200', position: 'bottom-right' },
        { text: 'Instant Account Activation', dotClass: 'bg-emerald-200', position: 'footer' },
      ]}
      headerBadge={
        <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500/15 to-emerald-500/15 text-emerald-600 ring-1 ring-emerald-200/70">
          <ShieldCheck className="h-5 w-5" aria-hidden="true" />
        </div>
      }
      title="Verify Your Email"
      subtitle={
        <>
          Enter the 6-digit OTP sent to{' '}
          <span className="font-medium text-slate-700">{email || 'your email'}</span>
        </>
      }
    >
      <AlertBanner type="success" message={info} className="mb-4" />
      <AlertBanner type="error" message={error} className="mb-4" />

      <form onSubmit={handleVerify} className="space-y-4">
        {!location.state?.email && (
          <div>
            <label htmlFor="verify-email" className="mb-1.5 block text-sm font-medium text-slate-700">
              Email
            </label>
            <input
              id="verify-email"
              type="email"
              name="email"
              required
              autoComplete="username"
              spellCheck={false}
              autoCapitalize="none"
              enterKeyHint="next"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="glass-input"
            />
          </div>
        )}

        <div>
          <label htmlFor="verify-otp-code" className="mb-1.5 block text-sm font-medium text-slate-700">
            OTP Code
          </label>
          <input
            id="verify-otp-code"
            name="otpCode"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            enterKeyHint="done"
            pattern="\d{6}"
            required
            minLength={6}
            maxLength={6}
            value={otpCode}
            onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
            placeholder="123456"
            className="glass-input py-3 text-center text-xl font-bold tracking-[0.5em]"
          />
        </div>

        <button
          type="submit"
          disabled={loading || otpCode.length !== 6}
          className="glass-btn-primary w-full"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : 'Verify Email'}
        </button>
      </form>

      <div className="mt-5 text-center text-sm text-slate-500">
        Didn&apos;t receive the code?{' '}
        <button
          type="button"
          disabled={resending || cooldown > 0}
          onClick={handleResend}
          className="font-semibold text-sky-600 hover:underline disabled:cursor-not-allowed disabled:opacity-50"
        >
          {resending
            ? 'Sending...'
            : cooldown > 0
              ? `Resend in ${cooldown}s`
              : 'Resend OTP'}
        </button>
      </div>

      <p className="mt-3 text-center text-xs text-slate-400">
        Wrong email?{' '}
        <Link to="/register" className="font-medium text-slate-600 hover:underline">
          Register again
        </Link>
      </p>
    </AuthSplitLayout>
  );
}
