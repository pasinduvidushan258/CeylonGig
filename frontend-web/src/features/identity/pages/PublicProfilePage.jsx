import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Briefcase,
  Calendar,
  Globe,
  Loader2,
  MapPin,
  MessageSquare,
  Pencil,
  Sparkles,
  UserX,
} from 'lucide-react';
import { authApi } from '../services/authApi';
import { chatApi } from '../../workspace/services/chatApi';
import { useAuth } from '../../../context/AuthContext';
import AlertBanner from '../../../components/ui/AlertBanner';
import { extractApiError } from '../../../utils/apiError';

function PublicProfileContent({ userId }) {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [startingChat, setStartingChat] = useState(false);
  const [chatError, setChatError] = useState('');

  useEffect(() => {
    let cancelled = false;
    authApi
      .getPublicProfile(userId)
      .then((res) => {
        if (!cancelled) {
          setProfile(res.data);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(extractApiError(err, 'User profile could not be found.'));
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [userId]);

  if (loading) {
    return (
      <div className="flex min-h-[55vh] items-center justify-center">
        <div className="glass-card flex items-center gap-3 px-6 py-4 text-sm font-medium text-slate-600">
          <Loader2 className="h-5 w-5 animate-spin text-sky-500" />
          Loading profile...
        </div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="mx-auto max-w-md py-12">
        <div className="glass-card p-8 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-500">
            <UserX className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-bold text-slate-800">Profile Not Found</h1>
          <p className="mt-1 text-sm text-slate-500">{error}</p>
          <Link to="/" className="glass-btn-primary mt-6">
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  const avatarLetter = (profile.fullName?.[0] || 'U').toUpperCase();
  const memberSince = profile.memberSince
    ? new Date(profile.memberSince).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
    : 'Member';
  const isSeller = profile.roles?.includes('SELLER');
  const isOwnProfile = Boolean(user?.id && user.id === profile.id);

  const handleContact = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: location } });
      return;
    }

    setStartingChat(true);
    setChatError('');
    try {
      const conv = await chatApi.startOrGetConversation({
        recipientId: profile.id,
        sellerId: isSeller ? profile.id : undefined,
      });
      navigate(conv?.id ? `/messages/${conv.id}` : '/messages');
    } catch (err) {
      setChatError(extractApiError(err, 'Could not start chat right now. Please try again.'));
    } finally {
      setStartingChat(false);
    }
  };

  return (
    <div className="space-y-6">
      <AlertBanner type="error" message={chatError} />

      {/* Top Glass Hero Card */}
      <div className="glass-card p-6 sm:p-8">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-5">
            {profile.avatarUrl ? (
              <img
                src={profile.avatarUrl}
                alt={profile.fullName}
                className="h-24 w-24 rounded-full border-4 border-white object-cover shadow-md"
              />
            ) : (
              <div className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-white bg-gradient-to-tr from-sky-500 to-emerald-400 text-3xl font-bold text-white shadow-md">
                {avatarLetter}
              </div>
            )}

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold text-slate-800">{profile.fullName}</h1>
                {profile.roles?.map((role) => (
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

              <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-slate-500">
                {profile.location && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-sky-500" />
                    {profile.location}
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-emerald-500" />
                  Member since {memberSince}
                </span>
              </div>
            </div>
          </div>

          {isOwnProfile ? (
            <Link to="/profile" className="glass-btn-primary shrink-0">
              <Pencil className="h-4 w-4" aria-hidden="true" />
              Edit My Profile
            </Link>
          ) : (
            <button
              type="button"
              onClick={handleContact}
              disabled={startingChat}
              className="glass-btn-primary shrink-0"
            >
              {startingChat ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <MessageSquare className="h-4 w-4" aria-hidden="true" />
              )}
              {startingChat ? 'Opening Chat...' : `Contact ${isSeller ? 'Seller' : 'User'}`}
            </button>
          )}
        </div>
      </div>

      {/* Body Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          <div className="glass-card p-6">
            <h2 className="text-base font-bold text-slate-800">About</h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600">
              {profile.bio?.trim() ? profile.bio : 'No bio added yet.'}
            </p>
          </div>

          <div className="glass-card p-6">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-800">
              <Sparkles className="h-4 w-4 text-emerald-500" />
              Skills
            </h2>
            {profile.skills?.length > 0 ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {profile.skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-full border border-emerald-200/80 bg-emerald-50/80 px-3 py-1 text-xs font-semibold text-emerald-700"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-2 text-sm text-slate-400">No skills listed yet.</p>
            )}
          </div>

          <div className="glass-card p-6">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-800">
              <Globe className="h-4 w-4 text-sky-500" />
              Languages
            </h2>
            {profile.languages?.length > 0 ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {profile.languages.map((lang) => (
                  <span
                    key={lang}
                    className="rounded-full border border-sky-200/80 bg-sky-50/80 px-3 py-1 text-xs font-semibold text-sky-700"
                  >
                    {lang}
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-2 text-sm text-slate-400">No languages listed yet.</p>
            )}
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="glass-card flex h-full min-h-[260px] flex-col items-center justify-center p-8 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500/15 to-emerald-500/15 text-sky-600">
              <Briefcase className="h-6 w-6" />
            </div>
            <h2 className="text-lg font-bold text-slate-800">
              Services by {profile.fullName}
            </h2>
            <p className="mt-1 max-w-sm text-sm text-slate-500">
              Active gigs from <span className="font-medium text-slate-700">gig-service</span> will appear here once the marketplace catalog is connected.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PublicProfilePage() {
  const { userId } = useParams();
  return <PublicProfileContent key={userId} userId={userId} />;
}
