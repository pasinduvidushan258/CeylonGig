import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, ShieldCheck, Star, Zap } from 'lucide-react';
import authHeroImg from '../../assets/auth-hero.jpg';
import logo from '../../assets/logo.jpeg';

const DEFAULT_BADGES = [
  {
    text: 'Verified Sri Lankan Talent',
    dotClass: 'bg-emerald-300',
    position: 'top-left',
    Icon: CheckCircle2,
  },
  {
    text: '4.9 / 5 Client Rating',
    dotClass: 'bg-amber-300',
    position: 'bottom-right',
    Icon: Star,
  },
  {
    text: 'Escrow Protected Orders',
    dotClass: 'bg-sky-200',
    position: 'footer',
    Icon: Zap,
  },
];

/**
 * Unified Frosted Split Showcase (Idea 1 + Freelancer Photo Hybrid) shared across auth pages.
 * Renders a single rounded glass card split into a Blue-Green showcase with framed studio
 * imagery and floating trust pills on the left, and the CeylonGig form panel on the right.
 */
export default function AuthSplitLayout({
  heroEyebrow = "Sri Lanka's Modern Freelance Hub",
  heroTitle = 'Hire top talent or turn your skills into income.',
  heroSubtitle = 'Connect directly with verified designers, developers, and creators across Sri Lanka with real-time chat & secure payments.',
  heroBadges = DEFAULT_BADGES,
  showAuthTabs = false,
  activeTab = 'login',
  headerBadge,
  title,
  subtitle,
  children,
}) {
  const topLeftBadge = heroBadges.find((b) => b.position === 'top-left') || heroBadges[0];
  const bottomRightBadge = heroBadges.find((b) => b.position === 'bottom-right') || heroBadges[1];
  const footerBadge = heroBadges.find((b) => b.position === 'footer') || heroBadges[2];

  return (
    <div className="relative flex min-h-dvh flex-col justify-center overflow-x-hidden bg-gradient-to-br from-sky-100/75 via-white to-emerald-100/75 px-4 py-6 text-slate-800 sm:px-6 lg:px-10">
      {/* Soft Ambient Blue-Green Outer Glows */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
        <div className="absolute -left-24 -top-24 h-96 w-96 rounded-full bg-sky-300/35 blur-3xl" />
        <div className="absolute -bottom-24 -right-24 h-[28rem] w-[28rem] rounded-full bg-emerald-300/35 blur-3xl" />
      </div>

      {/* Outer Floating Back to Home Pill (Desktop) */}
      <div className="hidden lg:block">
        <Link
          to="/"
          className="fixed left-7 top-6 z-30 inline-flex min-h-10 items-center gap-2 rounded-full border border-white/85 bg-white/85 px-4 py-2 text-xs font-semibold text-slate-700 shadow-[0_8px_24px_rgba(14,165,233,0.10)] backdrop-blur-xl transition hover:border-sky-300 hover:bg-white hover:text-sky-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Home
        </Link>
      </div>

      {/* Unified Centered Split Container */}
      <div className="mx-auto w-full max-w-[1040px]">
        {/* Mobile Top Bar (kept compact so inputs remain visible above mobile keyboard) */}
        <div className="mb-4 flex items-center justify-between lg:hidden">
          <Link to="/" className="inline-flex items-center gap-2">
            <img
              src={logo}
              alt="CeylonGig Logo"
              className="h-9 w-9 rounded-full border border-white object-cover shadow-sm"
            />
            <span className="text-lg font-bold tracking-tight text-slate-900">
              Ceylon
              <span className="bg-gradient-to-r from-sky-500 to-emerald-500 bg-clip-text text-transparent">
                Gig
              </span>
            </span>
          </Link>
          <Link
            to="/"
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-white/85 bg-white/85 px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-sm backdrop-blur-md transition hover:border-sky-300 hover:text-sky-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Home
          </Link>
        </div>

        <div className="grid grid-cols-1 overflow-hidden rounded-[28px] border border-white/85 bg-white/95 shadow-[0_24px_70px_rgba(14,165,233,0.14)] backdrop-blur-2xl lg:h-[min(calc(100dvh-2.5rem),660px)] lg:grid-cols-12">
          {/* Left Panel: Blue-Green Frosted Showcase + Framed Freelancer Photo + Floating Badges */}
          <aside className="relative hidden h-full flex-col justify-between overflow-hidden bg-gradient-to-br from-sky-600 via-cyan-600 to-emerald-500 p-7 text-white lg:col-span-6 lg:flex xl:p-8">
            {/* Subtle Architectural Glass Grid Overlay */}
            <div
              className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.08)_1px,transparent_1px)] bg-[size:32px_32px]"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -right-16 top-1/4 h-64 w-64 rounded-full bg-emerald-300/25 blur-3xl"
              aria-hidden="true"
            />

            {/* Top Hub Pill */}
            <div className="relative z-10">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/15 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-white shadow-sm backdrop-blur-md">
                <span className="inline-block h-2 w-2 rounded-full bg-emerald-300" aria-hidden="true" />
                {heroEyebrow}
              </span>
            </div>

            {/* Center Framed Studio Photo with Floating Glass Badges */}
            <div className="relative z-10 my-6 flex flex-col items-center">
              <div className="relative w-full max-w-[360px]">
                {/* Top-Left Floating Trust Badge */}
                {topLeftBadge && (
                  <div className="absolute -left-4 -top-4 z-20 inline-flex items-center gap-2 rounded-full border border-white/40 bg-sky-700/75 px-3.5 py-1.5 text-xs font-semibold text-white shadow-lg backdrop-blur-md">
                    <span className={`h-2 w-2 rounded-full ${topLeftBadge.dotClass || 'bg-emerald-300'}`} aria-hidden="true" />
                    {topLeftBadge.Icon && <topLeftBadge.Icon className="h-3.5 w-3.5 text-emerald-200" aria-hidden="true" />}
                    <span>{topLeftBadge.text}</span>
                  </div>
                )}

                {/* Frosted Glass Photo Frame */}
                <div className="rounded-2xl border border-white/35 bg-white/15 p-2 shadow-[0_20px_50px_rgba(15,23,42,0.20)] backdrop-blur-md">
                  <div className="aspect-[16/11] overflow-hidden rounded-xl">
                    <img
                      src={authHeroImg}
                      alt="Sri Lankan freelancer smiling while working on a laptop in a bright studio"
                      className="h-full w-full object-cover object-[center_20%]"
                      loading="eager"
                      fetchPriority="high"
                    />
                  </div>
                </div>

                {/* Bottom-Right Floating Rating / Security Badge */}
                {bottomRightBadge && (
                  <div className="absolute -bottom-4 -right-3 z-20 inline-flex items-center gap-2 rounded-full border border-white/40 bg-emerald-700/80 px-3.5 py-1.5 text-xs font-semibold text-white shadow-lg backdrop-blur-md">
                    {bottomRightBadge.Icon ? (
                      <bottomRightBadge.Icon className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                    ) : (
                      <ShieldCheck className="h-3.5 w-3.5 text-emerald-200" aria-hidden="true" />
                    )}
                    <span>{bottomRightBadge.text}</span>
                  </div>
                )}
              </div>

              {/* Supporting Pill Beneath Photo */}
              {footerBadge && (
                <div className="mt-7 inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/15 px-4 py-1.5 text-xs font-medium text-white shadow-sm backdrop-blur-md">
                  <span className={`h-2 w-2 rounded-full ${footerBadge.dotClass || 'bg-sky-200'}`} aria-hidden="true" />
                  {footerBadge.Icon && <footerBadge.Icon className="h-3.5 w-3.5 text-amber-200" aria-hidden="true" />}
                  <span>{footerBadge.text}</span>
                </div>
              )}
            </div>

            {/* Bottom Headline & Value Proposition */}
            <div className="relative z-10">
              <h2 className="text-2xl font-bold leading-snug tracking-tight text-white xl:text-[26px]">
                {heroTitle}
              </h2>
              {heroSubtitle && (
                <p className="mt-2 max-w-md text-sm leading-relaxed text-white/85">
                  {heroSubtitle}
                </p>
              )}
            </div>
          </aside>

          {/* Right Panel: Frosted White Auth Form Card */}
          <main className="flex flex-col justify-center bg-white/95 p-6 sm:p-8 lg:col-span-6 lg:h-full lg:overflow-y-auto lg:px-10 lg:py-7">
            <div className="mx-auto my-auto w-full max-w-[380px]">
              {/* Desktop CeylonGig Logo + Wordmark */}
              <div className="mb-4 hidden items-center gap-2.5 lg:flex">
                <img
                  src={logo}
                  alt="CeylonGig Logo"
                  className="h-9 w-9 rounded-full border border-slate-100 object-cover shadow-sm"
                />
                <span className="text-2xl font-bold tracking-tight text-slate-900">
                  Ceylon
                  <span className="bg-gradient-to-r from-sky-500 to-emerald-500 bg-clip-text text-transparent">
                    Gig
                  </span>
                </span>
              </div>

              {/* Segmented Auth Mode Pill Switcher (Sign In | Create Account) */}
              {showAuthTabs && (
                <nav
                  aria-label="Authentication mode"
                  className="mb-4 grid grid-cols-2 rounded-xl border border-slate-200/80 bg-slate-100/85 p-1"
                >
                  <Link
                    to="/login"
                    aria-current={activeTab === 'login' ? 'page' : undefined}
                    className={`rounded-lg px-4 py-1.5 text-center text-sm font-semibold transition-all ${
                      activeTab === 'login'
                        ? 'bg-white text-sky-600 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    aria-current={activeTab === 'register' ? 'page' : undefined}
                    className={`rounded-lg px-4 py-1.5 text-center text-sm font-semibold transition-all ${
                      activeTab === 'register'
                        ? 'bg-white text-emerald-600 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Create Account
                  </Link>
                </nav>
              )}

              {/* Contextual Badge / Heading / Subtitle */}
              {headerBadge && <div className="mb-3">{headerBadge}</div>}
              {title && (
                <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
              )}
              {subtitle && <p className="mt-1 mb-4 text-sm text-slate-500">{subtitle}</p>}

              {children}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
