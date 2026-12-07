import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Bell,
  ChevronDown,
  Grid,
  Home,
  Layers,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  RefreshCw,
  Settings,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import logo from '../../assets/logo.jpeg';

const navItems = [
  { name: 'Home', path: '/', icon: Home },
  { name: 'Categories', path: '/categories', icon: Grid },
  { name: 'Page 2', path: '/page-2', icon: Layers },
  { name: 'Page 3', path: '/page-3', icon: Sparkles },
];

export default function Navbar() {
  const { user, isAuthenticated, activeMode, switchMode, logout } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const avatarLetter = (user?.fullName?.[0] || user?.email?.[0] || 'U').toUpperCase();
  const isSeller = user?.roles?.includes('SELLER');

  const handleLogout = async () => {
    setDropdownOpen(false);
    setMobileMenuOpen(false);
    await logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-4 z-50 px-4">
      <nav className="mx-auto flex max-w-6xl items-center justify-between rounded-full border border-white/80 bg-white/75 px-4 py-2.5 shadow-[0_8px_30px_rgba(14,165,233,0.10)] backdrop-blur-xl">
        {/* 1. Logo & Brand Name */}
        <Link to="/" className="flex items-center gap-2.5 pl-1">
          <img
            src={logo}
            alt="CeylonGig Logo"
            className="h-9 w-9 rounded-full border border-white object-cover shadow-sm"
          />
          <span className="text-lg font-bold tracking-tight text-slate-800">
            Ceylon<span className="bg-gradient-to-r from-sky-500 to-emerald-500 bg-clip-text text-transparent">Gig</span>
          </span>
        </Link>

        {/* 2. Center Glass Navigation Pill (Desktop) */}
        <div className="hidden items-center gap-1 rounded-full border border-sky-100/80 bg-white/60 p-1 backdrop-blur-md md:flex">
          {navItems.map(({ name, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              className={({ isActive }) =>
                `flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-sky-500/10 to-emerald-500/10 text-sky-700 shadow-sm ring-1 ring-sky-200/70'
                    : 'text-slate-600 hover:bg-white/70 hover:text-slate-900'
                }`
              }
            >
              <Icon className="h-4 w-4" />
              {name}
            </NavLink>
          ))}
        </div>

        {/* 3. Right Side: Guest vs Logged-in + Mobile Menu Toggle */}
        <div className="flex items-center gap-2">
          {!isAuthenticated ? (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="rounded-full border border-slate-200/80 bg-white/75 px-4 py-1.5 text-sm font-medium text-slate-700 transition hover:border-sky-300 hover:bg-white hover:text-sky-600"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="rounded-full bg-gradient-to-r from-sky-500 to-emerald-500 px-4 py-1.5 text-sm font-semibold text-white shadow-sm shadow-sky-500/20 transition hover:brightness-105"
              >
                Register
              </Link>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/orders"
                title="Orders"
                className="hidden h-9 w-9 items-center justify-center rounded-full border border-white/80 bg-white/70 text-slate-600 transition hover:border-sky-200 hover:bg-sky-50/80 hover:text-sky-600 sm:flex"
              >
                <Package className="h-4 w-4" />
              </Link>

              <Link
                to="/messages"
                title="Messages"
                className="hidden h-9 w-9 items-center justify-center rounded-full border border-white/80 bg-white/70 text-slate-600 transition hover:border-sky-200 hover:bg-sky-50/80 hover:text-sky-600 sm:flex"
              >
                <MessageSquare className="h-4 w-4" />
              </Link>

              <button
                type="button"
                title="Notifications"
                className="hidden h-9 w-9 items-center justify-center rounded-full border border-white/80 bg-white/70 text-slate-600 transition hover:border-sky-200 hover:bg-sky-50/80 hover:text-sky-600 sm:flex"
              >
                <Bell className="h-4 w-4" />
              </button>

              {/* User Avatar + Mode Badge + Dropdown */}
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setDropdownOpen((prev) => !prev)}
                  className="flex items-center gap-2 rounded-full border border-white/90 bg-white/80 py-1 pl-1 pr-2.5 shadow-sm transition hover:border-sky-300 hover:bg-white"
                >
                  {user?.avatarUrl ? (
                    <img
                      src={user.avatarUrl}
                      alt={user.fullName || 'Avatar'}
                      className="h-8 w-8 rounded-full object-cover ring-2 ring-white"
                    />
                  ) : (
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-tr from-sky-500 to-emerald-400 text-sm font-bold text-white">
                      {avatarLetter}
                    </div>
                  )}

                  <span
                    className={`hidden rounded-full px-2.5 py-0.5 text-xs font-semibold sm:inline-block ${
                      activeMode === 'SELLER'
                        ? 'border border-emerald-200/80 bg-emerald-50/80 text-emerald-700'
                        : 'border border-sky-200/80 bg-sky-50/80 text-sky-700'
                    }`}
                  >
                    {activeMode === 'SELLER' ? 'Seller' : 'Buyer'}
                  </span>

                  <ChevronDown className="h-4 w-4 text-slate-400" />
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-64 overflow-hidden rounded-2xl border border-white/80 bg-white/90 p-2 shadow-xl shadow-sky-900/10 backdrop-blur-xl">
                    <div className="border-b border-slate-100 px-3 py-2.5">
                      <p className="truncate text-sm font-semibold text-slate-800">
                        {user?.fullName || 'CeylonGig User'}
                      </p>
                      <p className="truncate text-xs text-slate-500">{user?.email}</p>
                    </div>

                    <div className="border-b border-slate-100 py-1.5">
                      {isSeller ? (
                        <button
                          type="button"
                          onClick={() => {
                            switchMode();
                            setDropdownOpen(false);
                          }}
                          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-emerald-600 transition hover:bg-emerald-50/80"
                        >
                          <RefreshCw className="h-4 w-4" />
                          Switch to {activeMode === 'SELLER' ? 'Buyer' : 'Seller'}
                        </button>
                      ) : (
                        <Link
                          to="/profile"
                          onClick={() => setDropdownOpen(false)}
                          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-emerald-600 transition hover:bg-emerald-50/80"
                        >
                          <Sparkles className="h-4 w-4" />
                          Become a Seller
                        </Link>
                      )}
                    </div>

                    <div className="py-1.5">
                      <Link
                        to="/profile"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-slate-700 transition hover:bg-sky-50/70 hover:text-sky-700"
                      >
                        <User className="h-4 w-4 text-slate-400" />
                        My Profile
                      </Link>
                      <Link
                        to="/settings"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-slate-700 transition hover:bg-sky-50/70 hover:text-sky-700"
                      >
                        <Settings className="h-4 w-4 text-slate-400" />
                        Settings
                      </Link>
                    </div>

                    <div className="border-t border-slate-100 pt-1.5">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-rose-600 transition hover:bg-rose-50/80"
                      >
                        <LogOut className="h-4 w-4" />
                        Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Mobile Hamburger Button */}
          <button
            type="button"
            aria-label="Toggle menu"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/80 bg-white/75 text-slate-600 transition hover:text-sky-600 md:hidden"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      {/* Mobile Glass Drawer */}
      {mobileMenuOpen && (
        <div className="mx-auto mt-2 max-w-6xl rounded-3xl border border-white/80 bg-white/85 p-3 shadow-xl shadow-sky-900/10 backdrop-blur-xl md:hidden">
          <div className="space-y-1">
            {navItems.map(({ name, path, icon: Icon }) => (
              <NavLink
                key={path}
                to={path}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 rounded-2xl px-4 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-gradient-to-r from-sky-500/10 to-emerald-500/10 text-sky-700'
                      : 'text-slate-700 hover:bg-white/80'
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                {name}
              </NavLink>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
