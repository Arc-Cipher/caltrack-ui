import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  HeartPulse, 
  LayoutDashboard, 
  BookOpen, 
  UtensilsCrossed, 
  User as UserIcon, 
  LogOut, 
  Target,
  Plus
} from 'lucide-react';

interface NavbarProps {
  onQuickLog?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onQuickLog }) => {
  const { username, profile, logout, isAuthenticated } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  if (!isAuthenticated) return null;

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navLinks = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Food Log', path: '/food-log', icon: BookOpen },
    { name: 'Custom Meals', path: '/custom-meals', icon: UtensilsCrossed },
    { name: 'Profile & Goals', path: '/profile', icon: UserIcon },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand */}
          <div className="flex items-center space-x-3">
            <Link to="/dashboard" className="flex items-center space-x-2.5 group">
              <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center text-white shadow-xs group-hover:bg-emerald-700 transition-colors">
                <HeartPulse className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-lg tracking-tight text-slate-900 flex items-center gap-1">
                  CalTrack
                  <span className="text-[10px] uppercase tracking-wider font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded-full border border-emerald-200/60 hidden sm:inline">
                    Health
                  </span>
                </span>
                <span className="text-[10px] text-slate-500 font-medium hidden sm:block">
                  Clinical & Daily Nutrition
                </span>
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            <nav className="hidden md:flex items-center space-x-1 ml-6">
              {navLinks.map((link) => {
                const Icon = link.icon;
                const isActive = location.pathname === link.path;
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-emerald-50 text-emerald-800 font-semibold border border-emerald-200/50'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-700' : 'text-slate-400'}`} />
                    <span>{link.name}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Right Section: Target Pill, Log Button, User profile, Logout */}
          <div className="flex items-center space-x-3">
            {profile?.targetCalories ? (
              <div className="hidden sm:flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-slate-50 border border-slate-200 text-xs text-slate-600">
                <Target className="w-3.5 h-3.5 text-emerald-600" />
                <span className="text-slate-500">Goal:</span>
                <span className="font-semibold text-slate-800">{profile.targetCalories} kcal</span>
              </div>
            ) : null}

            {onQuickLog && (
              <button
                onClick={onQuickLog}
                className="hidden sm:flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs active:scale-95 transition-all"
              >
                <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>Log Meal</span>
              </button>
            )}

            <div className="flex items-center space-x-2 sm:pl-3 sm:border-l sm:border-slate-200">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-800 flex items-center justify-center font-bold text-xs uppercase">
                  {username ? username.slice(0, 2) : 'U'}
                </div>
                <span className="text-sm font-medium text-slate-700 hidden lg:inline">
                  {username}
                </span>
              </div>

              <button
                onClick={handleLogout}
                title="Sign out"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
