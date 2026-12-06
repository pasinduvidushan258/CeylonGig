import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Bell,
  ChevronDown,
  Grid,
  Home,
  Layers,
  LogOut,
  MessageSquare,
  Package,
  RefreshCw,
  Settings,
  Sparkles,
  User,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const navItems = [
  { name: 'Home', path: '/', icon: Home },
  { name: 'Categories', path: '/categories', icon: Grid },
  { name: 'Page 2', path: '/page-2', icon: Layers },
  { name: 'Page 3', path: '/page-3', icon: Sparkles },
];

export default function Navbar() {
  const { user, isAuthenticated, activeMode, switchMode, logout } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  // Dropdown menu close when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close dropdown when navigating to a new page
  const avatarLetter = (user?.email?.[0] || user?.fullName?.[0] || 'U').toUpperCase();
  const isSeller = user?.roles?.includes('SELLER');

  const handleLogout = async () => {
    setDropdownOpen(false);
    await logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-4 z-50 px-4">
      <nav className="mx-auto flex max-w-6xl items-center justify-between rounded-full border border-sky-100 bg-white/90 px-4 py-2.5 shadow-lg shadow-sky-100/50 backdrop-blur-md">
        {/* 1. Logo & Brand Name */}
        <Link to="/" className="flex items-center gap-2.5 pl-1">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-tr from-sky-500 to-emerald-400 font-bold text-white shadow-sm">
            CG
          </div>
          <span className="text-lg font-bold tracking-tight text-slate-800">
            Ceylon<span className="text-emerald-500">Gig</span>
          </span>
        </Link>

        {/* 2. Center Navigation Pill */}
        <div className="hidden items-center gap-1 rounded-full bg-slate-100/80 p-1 md:flex">
          {navItems.map(({ name, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              className={({ isActive }) =>
                `flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-white text-sky-600 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`
              }
            >
              <Icon className="h-4 w-4" />
              {name}
            </NavLink>
          ))}
        </div>

        {/* 3. Right Side: Guest vs Logged-in */}
        {!isAuthenticated ? (
          <div className="flex items-center gap-2">
            <Link
              to="/login"
              className="rounded-full border border-slate-200 px-4 py-1.5 text-sm font-medium text-slate-700 transition hover:border-sky-300 hover:text-sky-600"
            >
              Login
            </Link>
            <Link
              to="/register"
              className="rounded-full bg-gradient-to-r from-sky-500 to-emerald-500 px-4 py-1.5 text-sm font-medium text-white shadow-sm transition hover:opacity-95"
            >
              Register
            </Link>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            {/* Orders Icon */}
            <Link
              to="/orders"
              title="Orders"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition hover:bg-sky-50 hover:text-sky-600"
            >
              <Package className="h-4 w-4" />
            </Link>

            {/* Messages Icon */}
            <Link
              to="/messages"
              title="Messages"
              className="relative flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition hover:bg-sky-50 hover:text-sky-600"
            >
              <MessageSquare className="h-4 w-4" />
            </Link>

            {/* Notifications Icon + Badge */}
            <button
              type="button"
              title="Notifications"
              className="relative flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition hover:bg-sky-50 hover:text-sky-600"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                3
              </span>
            </button>

            {/* User Avatar + Role Badge + Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setDropdownOpen((prev) => !prev)}
                className="flex items-center gap-2 rounded-full border border-slate-200 bg-white py-1 pl-1 pr-2.5 transition hover:border-sky-300"
              >
                {user?.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt="Avatar"
                    className="h-8 w-8 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-tr from-sky-500 to-emerald-400 text-sm font-bold text-white">
                    {avatarLetter}
                  </div>
                )}

                <span
                  className={`hidden rounded-full px-2 py-0.5 text-xs font-semibold sm:inline-block ${
                    activeMode === 'SELLER'
                      ? 'bg-emerald-50 text-emerald-600'
                      : 'bg-sky-50 text-sky-600'
                  }`}
                >
                  {activeMode === 'SELLER' ? 'Seller' : 'Buyer'}
                </span>

                <ChevronDown className="h-4 w-4 text-slate-400" />
              </button>

              {/* Dropdown Menu */}
              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-60 overflow-hidden rounded-2xl border border-slate-100 bg-white p-2 shadow-xl shadow-slate-200/60">
                  <div className="border-b border-slate-100 px-3 py-2.5">
                    <p className="truncate text-sm font-semibold text-slate-800">
                      {user?.fullName || 'CeylonGig User'}
                    </p>
                    <p className="truncate text-xs text-slate-500">{user?.email}</p>
                  </div>

                  {/* Mode Switch / Become Seller */}
                  <div className="border-b border-slate-100 py-1.5">
                    {isSeller ? (
                      <button
                        type="button"
                        onClick={() => {
                          switchMode();
                          setDropdownOpen(false);
                        }}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-emerald-600 transition hover:bg-emerald-50"
                      >
                        <RefreshCw className="h-4 w-4" />
                        Switch to {activeMode === 'SELLER' ? 'Buyer' : 'Seller'}
                      </button>
                    ) : (
                      <Link
                        to="/profile"
                        onClick={() => setDropdownOpen(false)}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-emerald-600 transition hover:bg-emerald-50"
                      >
                        <Sparkles className="h-4 w-4" />
                        Become a Seller
                      </Link>
                    )}
                  </div>

                  {/* Dummy Menu Items */}
                  <div className="py-1.5">
                    <Link
                      to="/profile"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-slate-700 transition hover:bg-slate-50"
                    >
                      <User className="h-4 w-4 text-slate-400" />
                      My Profile
                    </Link>
                    <Link
                      to="/settings"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-slate-700 transition hover:bg-slate-50"
                    >
                      <Settings className="h-4 w-4 text-slate-400" />
                      Settings
                    </Link>
                  </div>

                  {/* Logout */}
                  <div className="border-t border-slate-100 pt-1.5">
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-rose-600 transition hover:bg-rose-50"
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
      </nav>
    </header>
  );
}