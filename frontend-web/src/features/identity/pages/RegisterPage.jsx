import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Briefcase, Eye, EyeOff, Loader2, Lock, Mail, ShoppingBag, User } from 'lucide-react';
import { authApi } from '../services/authApi';
import AlertBanner from '../../../components/ui/AlertBanner';
import { extractApiError } from '../../../utils/apiError';

const ROLE_OPTIONS = [
  {
    value: 'BUYER',
    title: "I'm a Buyer",
    subtitle: 'Hire skilled freelancers',
    Icon: ShoppingBag,
    activeClass: 'border-sky-400 bg-sky-50/80 ring-2 ring-sky-400/30',
    iconClass: 'bg-sky-500/15 text-sky-600',
  },
  {
    value: 'SELLER',
    title: "I'm a Seller",
    subtitle: 'Offer services & earn',
    Icon: Briefcase,
    activeClass: 'border-emerald-400 bg-emerald-50/80 ring-2 ring-emerald-400/30',
    iconClass: 'bg-emerald-500/15 text-emerald-600',
  },
];

export default function RegisterPage() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    role: 'BUYER',
  });
  const [showPassword, setShowPassword] = useState(false);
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
    <div className="flex min-h-[75vh] items-center justify-center">
      <div className="glass-card w-full max-w-md p-8">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold text-slate-800">Create an Account</h1>
          <p className="mt-1 text-sm text-slate-500">
            Join <span className="font-semibold text-emerald-600">CeylonGig</span> as a Buyer or Seller
          </p>
        </div>

        <AlertBanner type="error" message={error} className="mb-4" />

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Buyer / Seller Glass Role Selector */}
          <div className="grid grid-cols-2 gap-3">
            {ROLE_OPTIONS.map(({ value, title, subtitle, Icon, activeClass, iconClass }) => {
              const selected = formData.role === value;
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => setFormData((prev) => ({ ...prev, role: value }))}
                  className={`rounded-2xl border p-3 text-left backdrop-blur-md transition-all ${
                    selected
                      ? activeClass
                      : 'border-slate-200/80 bg-white/60 hover:border-sky-200 hover:bg-white/80'
                  }`}
                >
                  <div className={`mb-2 inline-flex h-8 w-8 items-center justify-center rounded-xl ${iconClass}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <p className="text-sm font-semibold text-slate-800">{title}</p>
                  <p className="text-xs text-slate-500">{subtitle}</p>
                </button>
              );
            })}
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Full Name</label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                name="fullName"
                required
                minLength={2}
                maxLength={100}
                value={formData.fullName}
                onChange={handleChange}
                placeholder="Pasindu Weerasingha"
                className="glass-input pl-10"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Email</label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="email"
                name="email"
                required
                value={formData.email}
                onChange={handleChange}
                placeholder="you@example.com"
                className="glass-input pl-10"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Password</label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                required
                minLength={6}
                maxLength={72}
                value={formData.password}
                onChange={handleChange}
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

          <button type="submit" disabled={loading} className="glass-btn-primary w-full">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Register & Send OTP'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-sky-600 hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
