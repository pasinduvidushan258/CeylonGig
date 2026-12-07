import { useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Briefcase,
  Calendar,
  Camera,
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  MapPin,
  Shield,
  Sparkles,
  User,
} from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { authApi } from '../services/authApi';
import AlertBanner from '../../../components/ui/AlertBanner';
import TagChipInput from '../../../components/ui/TagChipInput';
import { extractApiError } from '../../../utils/apiError';

function ProfileDetailsTab({ user, refreshUser }) {
  const [formData, setFormData] = useState({
    fullName: user?.fullName || '',
    location: user?.location || '',
    bio: user?.bio || '',
    skills: user?.skills || [],
    languages: user?.languages || [],
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      await authApi.updateProfile({
        fullName: formData.fullName.trim(),
        location: formData.location.trim(),
        bio: formData.bio.trim(),
        skills: formData.skills,
        languages: formData.languages,
      });
      await refreshUser();
      setSuccess('Profile details updated successfully.');
    } catch (err) {
      setError(extractApiError(err, 'Failed to update profile.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="glass-card p-6 sm:p-8">
      <div className="mb-6 border-b border-slate-100 pb-4">
        <h2 className="text-xl font-bold text-slate-800">Profile Details</h2>
        <p className="mt-1 text-sm text-slate-500">
          Keep your CeylonGig identity fresh so clients and freelancers can trust you.
        </p>
      </div>

      <AlertBanner type="success" message={success} className="mb-5" />
      <AlertBanner type="error" message={error} className="mb-5" />

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Full Name</label>
            <input
              type="text"
              required
              minLength={2}
              maxLength={100}
              value={formData.fullName}
              onChange={(e) => {
                setFormData((prev) => ({ ...prev, fullName: e.target.value }));
                setError('');
                setSuccess('');
              }}
              placeholder="Your full name"
              className="glass-input"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Location</label>
            <div className="relative">
              <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                maxLength={100}
                value={formData.location}
                onChange={(e) => {
                  setFormData((prev) => ({ ...prev, location: e.target.value }));
                  setError('');
                  setSuccess('');
                }}
                placeholder="e.g. Colombo, Sri Lanka"
                className="glass-input pl-10"
              />
            </div>
          </div>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="text-sm font-medium text-slate-700">Bio</label>
            <span className="text-xs text-slate-400">{formData.bio.length} / 500</span>
          </div>
          <textarea
            rows={4}
            maxLength={500}
            value={formData.bio}
            onChange={(e) => {
              setFormData((prev) => ({ ...prev, bio: e.target.value }));
              setError('');
              setSuccess('');
            }}
            placeholder="Tell buyers or sellers about your experience, work style, and strengths..."
            className="glass-input resize-none"
          />
        </div>

        <TagChipInput
          label="Skills"
          items={formData.skills}
          maxItems={20}
          tone="emerald"
          placeholder="e.g. React, UI/UX Design, Spring Boot"
          onChange={(skills) => {
            setFormData((prev) => ({ ...prev, skills }));
            setError('');
            setSuccess('');
          }}
        />

        <TagChipInput
          label="Languages"
          items={formData.languages}
          maxItems={10}
          tone="sky"
          placeholder="e.g. Sinhala, English, Tamil"
          onChange={(languages) => {
            setFormData((prev) => ({ ...prev, languages }));
            setError('');
            setSuccess('');
          }}
        />

        <div className="flex justify-end pt-2">
          <button type="submit" disabled={saving} className="glass-btn-primary">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}

function SecurityTab({ clearSession, navigate }) {
  const [formData, setFormData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.newPassword !== formData.confirmPassword) {
      setError('New password and confirmation password do not match.');
      return;
    }

    setSaving(true);
    try {
      const res = await authApi.changePassword({
        currentPassword: formData.currentPassword,
        newPassword: formData.newPassword,
      });
      clearSession();
      navigate('/login', {
        replace: true,
        state: {
          message: res.data?.message || 'Password changed successfully. Please log in again.',
        },
      });
    } catch (err) {
      setError(extractApiError(err, 'Failed to change password.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="glass-card p-6 sm:p-8">
      <div className="mb-6 border-b border-slate-100 pb-4">
        <h2 className="text-xl font-bold text-slate-800">Security &amp; Password</h2>
        <p className="mt-1 text-sm text-slate-500">
          Update your password. For security, changing your password logs out all active sessions.
        </p>
      </div>

      <AlertBanner type="error" message={error} className="mb-5" />

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">Current Password</label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type={showCurrent ? 'text' : 'password'}
              required
              value={formData.currentPassword}
              onChange={(e) => {
                setFormData((prev) => ({ ...prev, currentPassword: e.target.value }));
                setError('');
              }}
              placeholder="Enter current password"
              className="glass-input pl-10 pr-10"
            />
            <button
              type="button"
              onClick={() => setShowCurrent((prev) => !prev)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              {showCurrent ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">New Password</label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type={showNew ? 'text' : 'password'}
              required
              minLength={6}
              maxLength={72}
              value={formData.newPassword}
              onChange={(e) => {
                setFormData((prev) => ({ ...prev, newPassword: e.target.value }));
                setError('');
              }}
              placeholder="6 to 72 characters"
              className="glass-input pl-10 pr-10"
            />
            <button
              type="button"
              onClick={() => setShowNew((prev) => !prev)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">Confirm New Password</label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type={showConfirm ? 'text' : 'password'}
              required
              minLength={6}
              maxLength={72}
              value={formData.confirmPassword}
              onChange={(e) => {
                setFormData((prev) => ({ ...prev, confirmPassword: e.target.value }));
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

        <AlertBanner
          type="info"
          message="After updating your password, you will be redirected to sign in again."
        />

        <div className="flex justify-end pt-2">
          <button type="submit" disabled={saving} className="glass-btn-primary">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Update Password'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function ProfilePage() {
  const { user, refreshUser, updateAuthSession, clearSession } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const activeTab = location.pathname === '/settings' ? 'security' : 'profile';
  const isSeller = user?.roles?.includes('SELLER');

  const [avatarPreview, setAvatarPreview] = useState(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [becomingSeller, setBecomingSeller] = useState(false);
  const [bannerError, setBannerError] = useState('');
  const [bannerSuccess, setBannerSuccess] = useState('');

  const avatarLetter = (user?.fullName?.[0] || user?.email?.[0] || 'U').toUpperCase();
  const displayAvatar = avatarPreview || user?.avatarUrl;
  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
    : 'Recently joined';

  const handleAvatarSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setBannerError('');
    setBannerSuccess('');

    if (file.size > 5 * 1024 * 1024) {
      setBannerError('Image size must not exceed 5 MB.');
      e.target.value = '';
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setAvatarPreview(previewUrl);
    setUploadingAvatar(true);

    try {
      await authApi.uploadAvatar(file);
      await refreshUser();
      setBannerSuccess('Profile photo updated!');
    } catch (err) {
      setAvatarPreview(null);
      setBannerError(extractApiError(err, 'Failed to upload profile photo.'));
    } finally {
      URL.revokeObjectURL(previewUrl);
      setUploadingAvatar(false);
      e.target.value = '';
    }
  };

  const handleBecomeSeller = async () => {
    setBecomingSeller(true);
    setBannerError('');
    setBannerSuccess('');

    try {
      const res = await authApi.becomeSeller();
      await updateAuthSession(res.data);
      setBannerSuccess('Congratulations! Seller mode is now unlocked in your Navbar.');
    } catch (err) {
      setBannerError(extractApiError(err, 'Could not activate Seller role.'));
    } finally {
      setBecomingSeller(false);
    }
  };

  return (
    <div className="space-y-6">
      <AlertBanner type="success" message={bannerSuccess} />
      <AlertBanner type="error" message={bannerError} />

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Column: Glass Identity Card */}
        <aside className="space-y-5 lg:col-span-4">
          <div className="glass-card p-6 text-center">
            <div className="relative mx-auto h-28 w-28">
              {displayAvatar ? (
                <img
                  src={displayAvatar}
                  alt={user?.fullName || 'Avatar'}
                  className="h-28 w-28 rounded-full border-4 border-white object-cover shadow-md"
                />
              ) : (
                <div className="flex h-28 w-28 items-center justify-center rounded-full border-4 border-white bg-gradient-to-tr from-sky-500 to-emerald-400 text-3xl font-bold text-white shadow-md">
                  {avatarLetter}
                </div>
              )}

              <button
                type="button"
                disabled={uploadingAvatar}
                onClick={() => fileInputRef.current?.click()}
                title="Change profile photo"
                className="absolute bottom-0 right-0 flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-gradient-to-r from-sky-500 to-emerald-500 text-white shadow-md transition hover:scale-105 disabled:opacity-60"
              >
                {uploadingAvatar ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Camera className="h-4 w-4" />
                )}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleAvatarSelect}
                className="hidden"
              />
            </div>

            <h1 className="mt-4 text-xl font-bold text-slate-800">{user?.fullName}</h1>
            <p className="mt-0.5 text-sm text-slate-500">{user?.email}</p>

            <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
              {user?.emailVerified && (
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50/85 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Verified
                </span>
              )}
              {user?.roles?.map((role) => (
                <span
                  key={role}
                  className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                    role === 'SELLER'
                      ? 'border-emerald-200 bg-emerald-50/85 text-emerald-700'
                      : 'border-sky-200 bg-sky-50/85 text-sky-700'
                  }`}
                >
                  {role}
                </span>
              ))}
            </div>

            <div className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-left text-xs text-slate-500">
              {user?.location && (
                <div className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 text-sky-500" />
                  <span>{user.location}</span>
                </div>
              )}
              <div className="flex items-center gap-2">
                <Calendar className="h-3.5 w-3.5 text-emerald-500" />
                <span>Member since {memberSince}</span>
              </div>
            </div>

            {user?.id && (
              <Link
                to={`/users/${user.id}`}
                className="glass-btn-secondary mt-5 w-full text-xs"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                View Public Profile
              </Link>
            )}
          </div>

          {/* Hub Tab Switcher */}
          <div className="glass-card p-2">
            <button
              type="button"
              onClick={() => navigate('/profile')}
              className={`flex w-full items-center gap-2.5 rounded-2xl px-4 py-2.5 text-sm font-medium transition ${
                activeTab === 'profile'
                  ? 'bg-gradient-to-r from-sky-500/15 to-emerald-500/15 text-sky-700 ring-1 ring-sky-200/70'
                  : 'text-slate-600 hover:bg-white/70'
              }`}
            >
              <User className="h-4 w-4" />
              Profile Details
            </button>
            <button
              type="button"
              onClick={() => navigate('/settings')}
              className={`mt-1 flex w-full items-center gap-2.5 rounded-2xl px-4 py-2.5 text-sm font-medium transition ${
                activeTab === 'security'
                  ? 'bg-gradient-to-r from-sky-500/15 to-emerald-500/15 text-sky-700 ring-1 ring-sky-200/70'
                  : 'text-slate-600 hover:bg-white/70'
              }`}
            >
              <Shield className="h-4 w-4" />
              Security &amp; Password
            </button>
          </div>

          {/* Become a Seller Glass CTA */}
          {!isSeller && (
            <div className="rounded-3xl border border-emerald-200/80 bg-gradient-to-br from-sky-500/10 via-white/80 to-emerald-500/15 p-6 shadow-lg shadow-emerald-500/10 backdrop-blur-xl">
              <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-r from-sky-500 to-emerald-500 text-white shadow-sm">
                <Briefcase className="h-5 w-5" />
              </div>
              <h2 className="text-base font-bold text-slate-800">Start Selling on CeylonGig</h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Unlock Seller mode to create gigs, send custom offers, and earn from Sri Lankan &amp; global clients.
              </p>
              <button
                type="button"
                disabled={becomingSeller}
                onClick={handleBecomeSeller}
                className="glass-btn-primary mt-4 w-full text-xs"
              >
                {becomingSeller ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Become a Seller
                  </>
                )}
              </button>
            </div>
          )}
        </aside>

        {/* Right Column: Active Tab Content */}
        <section className="lg:col-span-8">
          {activeTab === 'security' ? (
            <SecurityTab clearSession={clearSession} navigate={navigate} />
          ) : (
            <ProfileDetailsTab key={user?.id || 'profile'} user={user} refreshUser={refreshUser} />
          )}
        </section>
      </div>
    </div>
  );
}
