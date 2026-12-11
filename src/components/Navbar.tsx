import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';
import { ConfirmDialog } from './ConfirmDialog';
import {
  Activity,
  LayoutDashboard,
  BookOpen,
  UtensilsCrossed,
  User as UserIcon,
  LogOut,
  Target,
  Plus,
} from 'lucide-react';

interface NavbarProps {
  onQuickLog?: () => void;
}

const PAGE_TITLES: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/food-log': 'Food log',
  '/custom-meals': 'Custom meals',
  '/profile': 'Profile & goals',
};

export const Navbar: React.FC<NavbarProps> = ({ onQuickLog }) => {
  const { username, profile, logout, isAuthenticated } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isLogoutDialogOpen, setIsLogoutDialogOpen] = useState(false);

  if (!isAuthenticated) return null;

  const handleConfirmLogout = async () => {
    await logout();
    toast.success('Signed out');
    navigate('/login');
  };

  const navLinks = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Food log', path: '/food-log', icon: BookOpen },
    { name: 'Custom meals', path: '/custom-meals', icon: UtensilsCrossed },
    { name: 'Profile', path: '/profile', icon: UserIcon },
  ];

  const currentTitle = PAGE_TITLES[location.pathname] || 'CalTrack';
  const hasPageLogButton =
    location.pathname === '/dashboard' || location.pathname === '/food-log';
  const showNavbarQuickLog = Boolean(onQuickLog && !hasPageLogButton);

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-xs border-b border-slate-200">
      <div className="ct-container">
        <div className="flex items-center justify-between h-16 gap-3">
          {/* Mobile Header: Logo + Current Page Title */}
          <div className="flex items-center gap-2.5 md:hidden min-w-0">
            <Link
              to="/dashboard"
              aria-label="CalTrack home"
              className="w-9 h-9 rounded-lg bg-green-700 flex items-center justify-center text-white shrink-0"
            >
              <Activity className="w-5 h-5" />
            </Link>
            <span className="text-base font-bold text-slate-900 truncate">
              {currentTitle}
            </span>
          </div>

          {/* Desktop Brand + Nav */}
          <div className="hidden md:flex items-center gap-6">
            <Link to="/dashboard" className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-green-700 hover:bg-green-800 flex items-center justify-center text-white transition-colors">
                <Activity className="w-5 h-5" />
              </div>
              <span className="font-bold text-lg tracking-tight text-slate-900">
                CalTrack
              </span>
            </Link>

            <nav className="flex items-center gap-1" aria-label="Main navigation">
              {navLinks.map((link) => {
                const Icon = link.icon;
                const isActive = location.pathname === link.path;
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    className={`min-h-[38px] flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-green-50 text-green-800 font-semibold border border-green-200'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${isActive ? 'text-green-700' : 'text-slate-500'}`} />
                    <span>{link.name}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Right Section */}
          <div className="flex items-center gap-2.5 shrink-0">
            {profile?.targetCalories ? (
              <div className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-50 border border-slate-200 text-xs text-slate-700">
                <Target className="w-3.5 h-3.5 text-green-700" />
                <span>Goal:</span>
                <span className="font-semibold text-slate-900 tabular-nums">
                  {profile.targetCalories.toLocaleString()} kcal
                </span>
              </div>
            ) : null}

            {showNavbarQuickLog && (
              <button
                type="button"
                onClick={onQuickLog}
                className="hidden sm:inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold transition-colors"
              >
                <Plus className="w-3.5 h-3.5 text-green-700" />
                <span>Log food</span>
              </button>
            )}

            <div className="flex items-center gap-2 sm:pl-2.5 sm:border-l sm:border-slate-200">
              <div className="flex items-center gap-2">
                <div
                  className="w-8 h-8 rounded-full bg-green-50 border border-green-200 text-green-800 flex items-center justify-center font-bold text-xs uppercase"
                  aria-hidden="true"
                >
                  {username ? username.slice(0, 2) : 'U'}
                </div>
                <span className="text-sm font-medium text-slate-700 hidden lg:inline">
                  {username}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setIsLogoutDialogOpen(true)}
                aria-label="Sign out"
                title="Sign out"
                className="min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-[36px] flex items-center justify-center rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      </header>

      <ConfirmDialog
        isOpen={isLogoutDialogOpen}
        onClose={() => setIsLogoutDialogOpen(false)}
        onConfirm={handleConfirmLogout}
        title="Sign out?"
        description="You will need to sign in again to access your calorie logs and profile."
        confirmLabel="Sign out"
        variant="default"
      />
    </>
  );
};
