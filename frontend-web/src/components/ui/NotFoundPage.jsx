import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import logo from '../../assets/logo.jpeg';

/**
 * Custom 3D-shaded fluffy CeylonGig mascot scratching its head in confusion.
 * Transparent vector artwork sits cleanly over the oversized "404" backdrop.
 */
function LostMascotIllustration() {
  return (
    <svg
      viewBox="0 0 260 280"
      className="h-52 w-52 select-none drop-shadow-[0_22px_28px_rgba(14,116,144,0.28)] sm:h-64 sm:w-64"
      role="img"
      aria-label="Confused fluffy blue CeylonGig mascot scratching its head"
    >
      <defs>
        <radialGradient id="furBody" cx="42%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="55%" stopColor="#0284c7" />
          <stop offset="100%" stopColor="#0c4a6e" />
        </radialGradient>
        <radialGradient id="furBelly" cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#7dd3fc" stopOpacity="0.85" />
          <stop offset="65%" stopColor="#0ea5e9" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#0284c7" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="furArm" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#0369a1" />
        </linearGradient>
        <radialGradient id="tailTip" cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#f0fdfa" />
          <stop offset="100%" stopColor="#bae6fd" />
        </radialGradient>
        <radialGradient id="floorShadow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#0c4a6e" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#0c4a6e" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Soft ground shadow */}
      <ellipse cx="134" cy="260" rx="68" ry="12" fill="url(#floorShadow)" />

      {/* Fluffy curved tail on the left */}
      <path
        d="M84 205 C42 212, 30 170, 50 144 C59 133, 74 140, 68 156 C61 174, 68 188, 90 189 Z"
        fill="url(#furArm)"
      />
      <path
        d="M49 144 C40 152, 41 168, 52 174 C60 167, 63 153, 59 141 C56 138, 51 140, 49 144 Z"
        fill="url(#tailTip)"
      />

      {/* Right hanging arm */}
      <path
        d="M180 142 C205 154, 214 185, 203 205 C197 215, 184 211, 183 198 C182 184, 179 170, 170 162 Z"
        fill="url(#furArm)"
      />

      {/* Stubby left & right feet */}
      <g>
        <ellipse cx="107" cy="248" rx="22" ry="12" fill="#0369a1" />
        <ellipse cx="157" cy="248" rx="22" ry="12" fill="#0369a1" />
        <circle cx="95" cy="252" r="3" fill="#082f49" />
        <circle cx="105" cy="254" r="3" fill="#082f49" />
        <circle cx="115" cy="252" r="3" fill="#082f49" />
        <circle cx="149" cy="252" r="3" fill="#082f49" />
        <circle cx="159" cy="254" r="3" fill="#082f49" />
        <circle cx="169" cy="252" r="3" fill="#082f49" />
      </g>

      {/* Main fluffy pear-shaped body with fur tufts */}
      <path
        d="M132 48
           C144 48, 152 54, 160 58
           C172 64, 181 78, 184 95
           C193 108, 195 124, 191 140
           C196 158, 195 182, 187 201
           C179 224, 162 242, 132 242
           C102 242, 85 224, 77 201
           C69 182, 68 158, 73 140
           C69 124, 71 108, 80 95
           C83 78, 92 64, 104 58
           C112 54, 120 48, 132 48 Z"
        fill="url(#furBody)"
      />

      {/* Top head fur tufts */}
      <path
        d="M116 53 L123 36 L130 50 L138 34 L144 51 L154 40 L152 56 Z"
        fill="#38bdf8"
      />

      {/* Subtle emerald-teal belly highlight */}
      <ellipse cx="132" cy="172" rx="44" ry="52" fill="url(#furBelly)" />

      {/* Left arm raised scratching head */}
      <path
        d="M84 146 C54 128, 48 84, 76 61 C88 51, 107 48, 118 54 C124 58, 121 69, 111 71 C98 73, 82 82, 79 98 C77 110, 82 122, 92 132 Z"
        fill="url(#furArm)"
      />

      {/* Expressive big eyes */}
      <g>
        <ellipse cx="115" cy="100" rx="14" ry="17" fill="#ffffff" />
        <ellipse cx="149" cy="100" rx="14" ry="17" fill="#ffffff" />
        <circle cx="117" cy="101" r="7.5" fill="#0f172a" />
        <circle cx="147" cy="101" r="7.5" fill="#0f172a" />
        <circle cx="119.5" cy="98" r="2.6" fill="#ffffff" />
        <circle cx="149.5" cy="98" r="2.6" fill="#ffffff" />
        <circle cx="114" cy="104" r="1.2" fill="#ffffff" opacity="0.8" />
        <circle cx="144" cy="104" r="1.2" fill="#ffffff" opacity="0.8" />

        {/* Worried furrowed eyebrows */}
        <path
          d="M100 84 Q113 80 124 73"
          fill="none"
          stroke="#082f49"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          d="M164 84 Q151 80 140 73"
          fill="none"
          stroke="#082f49"
          strokeWidth="5"
          strokeLinecap="round"
        />
      </g>

      {/* Confused mouth with two cute little teeth */}
      <g>
        <path
          d="M113 136 Q132 124 151 136 Q146 144 132 142 Q118 144 113 136 Z"
          fill="#082f49"
        />
        <path d="M122 135 L125 140 L128 135 Z" fill="#ffffff" />
        <path d="M136 135 L139 140 L142 135 Z" fill="#ffffff" />
      </g>
    </svg>
  );
}

export default function NotFoundPage() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="relative flex min-h-dvh flex-col justify-between overflow-hidden bg-gradient-to-b from-sky-400/75 via-cyan-100/70 to-emerald-50/90 text-slate-900">
      {/* Soft Cloud & Blue-Green Atmospheric Glows */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
        <div className="absolute -left-24 top-16 h-80 w-80 rounded-full bg-white/55 blur-3xl" />
        <div className="absolute right-[-4rem] top-12 h-96 w-96 rounded-full bg-emerald-200/50 blur-3xl" />
        <div className="absolute bottom-[-5rem] left-1/4 h-96 w-[34rem] rounded-full bg-white/80 blur-3xl" />
      </div>

      {/* Minimal Top Bar matching Reference Layout */}
      <header className="relative z-20 mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <Link to="/" className="inline-flex items-center gap-2.5">
          <img
            src={logo}
            alt="CeylonGig Logo"
            className="h-9 w-9 rounded-full border-2 border-white object-cover shadow-sm"
          />
          <span className="text-lg font-bold tracking-tight text-white drop-shadow-sm">
            CeylonGig
          </span>
        </Link>

        {isAuthenticated ? (
          <Link
            to="/profile"
            className="inline-flex min-h-10 items-center rounded-xl border border-white/85 bg-white/90 px-4 py-2 text-sm font-semibold text-slate-800 shadow-sm backdrop-blur-md transition hover:bg-white hover:text-sky-700"
          >
            My Profile
          </Link>
        ) : (
          <Link
            to="/login"
            className="inline-flex min-h-10 items-center rounded-xl border border-white/85 bg-white/90 px-4 py-2 text-sm font-semibold text-slate-800 shadow-sm backdrop-blur-md transition hover:bg-white hover:text-sky-700"
          >
            Log in
          </Link>
        )}
      </header>

      {/* Main 404 Stage */}
      <main className="relative z-10 mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center px-4 pb-12 pt-2 text-center">
        <div className="relative flex items-center justify-center">
          {/* Oversized Translucent 404 Backdrop */}
          <p
            aria-hidden="true"
            className="select-none text-[8.5rem] font-black leading-none tracking-tight text-white/85 drop-shadow-[0_14px_40px_rgba(14,165,233,0.18)] sm:text-[13.5rem] md:text-[16.5rem]"
          >
            404
          </p>

          {/* Centered Fluffy 3D-Shaded Mascot */}
          <div className="pointer-events-none absolute inset-0 flex items-end justify-center translate-y-4 sm:translate-y-6">
            <LostMascotIllustration />
          </div>
        </div>

        {/* Spacer below overlapping mascot */}
        <div className="mt-10 sm:mt-12">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Oops, I think we&apos;re lost
          </h1>
          <p className="mt-2 text-sm text-slate-600 sm:text-base">
            Let&apos;s get you back somewhere familiar...
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/"
              className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/90 bg-white/95 px-6 py-2.5 text-sm font-semibold text-slate-800 shadow-[0_10px_30px_rgba(14,165,233,0.16)] backdrop-blur-xl transition hover:-translate-y-0.5 hover:border-sky-300 hover:bg-white hover:text-sky-700"
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full border border-slate-300 text-slate-600">
                <ArrowLeft className="h-3 w-3" aria-hidden="true" />
              </span>
              Back to Home
            </Link>

            <button
              type="button"
              onClick={() => navigate(-1)}
              className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/75 bg-white/60 px-5 py-2.5 text-sm font-medium text-slate-700 backdrop-blur-md transition hover:bg-white/90 hover:text-sky-700"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Go Back
            </button>
          </div>
        </div>
      </main>

      <div className="h-4" aria-hidden="true" />
    </div>
  );
}
