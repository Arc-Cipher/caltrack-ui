import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, BookOpen, UtensilsCrossed, User, Plus } from 'lucide-react';

interface MobileBottomNavProps {
  onOpenLogModal: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({ onOpenLogModal }) => {
  const location = useLocation();

  const tabs = [
    { label: 'Home', path: '/dashboard', icon: LayoutDashboard },
    { label: 'Food log', path: '/food-log', icon: BookOpen },
    { label: 'Meals', path: '/custom-meals', icon: UtensilsCrossed },
    { label: 'Profile', path: '/profile', icon: User },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-200 md:hidden"
    >
      <div className="flex items-center justify-around h-16 max-w-lg mx-auto px-2">
        {tabs.slice(0, 2).map((tab) => {
          const Icon = tab.icon;
          const isActive = location.pathname === tab.path;
          return (
            <Link
              key={tab.path}
              to={tab.path}
              className={`min-h-[44px] flex flex-col items-center justify-center flex-1 py-1 rounded-lg transition-colors ${
                isActive ? 'text-green-700 font-semibold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-xs mt-0.5">{tab.label}</span>
            </Link>
          );
        })}

        <div className="flex items-center justify-center px-1">
          <button
            type="button"
            onClick={onOpenLogModal}
            aria-label="Log food"
            title="Log food"
            className="w-12 h-12 rounded-full bg-green-700 hover:bg-green-800 text-white flex items-center justify-center transition-colors -translate-y-2 border-2 border-white"
          >
            <Plus className="w-6 h-6" />
          </button>
        </div>

        {tabs.slice(2).map((tab) => {
          const Icon = tab.icon;
          const isActive = location.pathname === tab.path;
          return (
            <Link
              key={tab.path}
              to={tab.path}
              className={`min-h-[44px] flex flex-col items-center justify-center flex-1 py-1 rounded-lg transition-colors ${
                isActive ? 'text-green-700 font-semibold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-xs mt-0.5">{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};
