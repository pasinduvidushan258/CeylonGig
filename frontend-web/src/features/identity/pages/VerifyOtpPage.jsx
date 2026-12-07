import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Loader2, ShieldCheck } from 'lucide-react';
import { authApi } from '../services/authApi';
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
    <div className="flex min-h-[75vh] items-center justify-center">
      <div className="glass-card w-full max-w-md p-8">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500/15 to-emerald-500/15 text-emerald-600 ring-1 ring-emerald-200/70">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold text-slate-800">Verify Your Email</h1>
          <p className="mt-1 text-sm text-slate-500">
            Enter the 6-digit OTP sent to{' '}
            <span className="font-medium text-slate-700">{email || 'your email'}</span>
          </p>
        </div>

        <AlertBanner type="success" message={info} className="mb-4" />
        <AlertBanner type="error" message={error} className="mb-4" />

        <form onSubmit={handleVerify} className="space-y-4">
          {!location.state?.email && (
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="glass-input"
              />
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">OTP Code</label>
            <input
              type="text"
              inputMode="numeric"
              required
              minLength={6}
              maxLength={6}
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
              placeholder="123456"
              className="glass-input py-3 text-center text-xl font-bold tracking-[0.5em]"
            />
          </div>

          <button type="submit" disabled={loading || otpCode.length !== 6} className="glass-btn-primary w-full">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Verify Email'}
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
      </div>
    </div>
  );
}
