import React from 'react';
import { Target, AlertTriangle } from 'lucide-react';

interface CalorieRingProps {
  targetCalories: number;
  consumedCalories: number;
  remainingCalories: number;
}

export const CalorieRing: React.FC<CalorieRingProps> = ({
  targetCalories,
  consumedCalories,
  remainingCalories,
}) => {
  const target = targetCalories || 2000;
  const percentage = Math.min(Math.round((consumedCalories / target) * 100), 100);
  const isOverTarget = remainingCalories < 0;

  // SVG parameters
  const size = 180;
  const strokeWidth = 12;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progressRatio = Math.min(consumedCalories / target, 1.0);
  const strokeDashoffset = circumference - progressRatio * circumference;

  let strokeColor = 'stroke-emerald-600';
  if (isOverTarget) {
    strokeColor = 'stroke-rose-600';
  } else if (percentage > 90) {
    strokeColor = 'stroke-amber-600';
  }

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs flex flex-col items-center justify-between">
      <div className="w-full flex items-center justify-between mb-4">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Energy Balance
        </span>
        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
          isOverTarget 
            ? 'bg-rose-50 text-rose-700 border border-rose-200' 
            : 'bg-emerald-50 text-emerald-800 border border-emerald-200/60'
        }`}>
          {isOverTarget ? 'Over Target' : `${percentage}% of goal`}
        </span>
      </div>

      <div className="relative w-[180px] h-[180px] flex items-center justify-center my-2">
        <svg className="w-full h-full -rotate-90 transform" viewBox={`0 0 ${size} ${size}`}>
          {/* Subtle background track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            className="stroke-slate-100 fill-none"
            strokeWidth={strokeWidth}
          />
          {/* Progress indicator */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            className={`${strokeColor} fill-none transition-all duration-700 ease-out`}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
          />
        </svg>

        {/* Center Content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            {isOverTarget ? 'Excess' : 'Remaining'}
          </span>
          <span className={`text-3xl font-extrabold tracking-tight ${isOverTarget ? 'text-rose-600' : 'text-slate-900'}`}>
            {Math.abs(remainingCalories).toLocaleString(undefined, { maximumFractionDigits: 0 })}
          </span>
          <span className="text-xs text-slate-500 font-medium">kcal</span>
        </div>
      </div>

      {/* Consumed vs Target stats */}
      <div className="grid grid-cols-2 gap-4 w-full mt-4 pt-4 border-t border-slate-100 text-center">
        <div className="flex flex-col">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Consumed</span>
          <span className="text-lg font-bold text-slate-800">
            {consumedCalories.toLocaleString(undefined, { maximumFractionDigits: 0 })}
            <span className="text-xs text-slate-500 font-normal ml-1">kcal</span>
          </span>
        </div>
        <div className="flex flex-col border-l border-slate-100">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Daily Target</span>
          <span className="text-lg font-bold text-slate-800 flex items-center justify-center space-x-1">
            <span>{target.toLocaleString()}</span>
            <span className="text-xs text-slate-500 font-normal">kcal</span>
          </span>
        </div>
      </div>

      {isOverTarget && (
        <div className="mt-3 flex items-center space-x-1.5 px-3 py-1.5 bg-rose-50 border border-rose-200/80 rounded-lg text-rose-700 text-xs font-medium w-full">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
          <span>Exceeded daily target by {Math.abs(remainingCalories).toFixed(0)} kcal</span>
        </div>
      )}
    </div>
  );
};
