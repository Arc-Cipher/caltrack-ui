import React from 'react';
import { AlertTriangle } from 'lucide-react';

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

  // Large hero SVG ring
  const size = 212;
  const strokeWidth = 14;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progressRatio = Math.min(Math.max(consumedCalories / target, 0), 1);
  const strokeDashoffset = circumference - progressRatio * circumference;

  let strokeColor = 'stroke-green-700';
  if (isOverTarget) {
    strokeColor = 'stroke-amber-600';
  } else if (percentage > 90) {
    strokeColor = 'stroke-amber-500';
  }

  return (
    <div className="ct-card p-6 sm:p-7 h-full flex flex-col justify-between">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-slate-900">Daily calories</h2>
          <p className="text-xs text-slate-600">Target {target.toLocaleString()} kcal</p>
        </div>
        <span
          className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${
            isOverTarget
              ? 'bg-amber-50 text-amber-800 border-amber-200'
              : 'bg-green-50 text-green-800 border-green-200'
          }`}
        >
          {isOverTarget ? 'Over target' : `${percentage}% of target`}
        </span>
      </div>

      {/* Hero Ring + Remaining/Consumed */}
      <div className="flex flex-col sm:flex-row items-center justify-center sm:justify-between gap-6 my-5">
        <div className="relative w-[212px] h-[212px] flex items-center justify-center shrink-0">
          <svg className="w-full h-full -rotate-90" viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              className="stroke-slate-100 fill-none"
              strokeWidth={strokeWidth}
            />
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

          <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
            <span className="text-xs font-semibold text-slate-600">
              {isOverTarget ? 'Over by' : 'Remaining'}
            </span>
            <span
              className={`text-4xl font-extrabold tracking-tight tabular-nums mt-0.5 ${
                isOverTarget ? 'text-amber-700' : 'text-slate-900'
              }`}
            >
              {Math.abs(remainingCalories).toLocaleString(undefined, { maximumFractionDigits: 0 })}
            </span>
            <span className="text-xs font-medium text-slate-600 mt-0.5">kcal</span>
          </div>
        </div>

        <div className="w-full sm:flex-1 grid grid-cols-2 sm:grid-cols-1 gap-3">
          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
            <span className="text-xs font-medium text-slate-600 block">Consumed</span>
            <div className="mt-1 flex items-baseline gap-1">
              <span className="text-2xl font-bold text-slate-900 tabular-nums">
                {consumedCalories.toLocaleString(undefined, { maximumFractionDigits: 0 })}
              </span>
              <span className="text-xs text-slate-600">kcal</span>
            </div>
          </div>

          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
            <span className="text-xs font-medium text-slate-600 block">Daily goal</span>
            <div className="mt-1 flex items-baseline gap-1">
              <span className="text-2xl font-bold text-slate-900 tabular-nums">
                {target.toLocaleString()}
              </span>
              <span className="text-xs text-slate-600">kcal</span>
            </div>
          </div>
        </div>
      </div>

      {isOverTarget && (
        <div className="flex items-center gap-2 px-3 py-2 bg-amber-50 border border-amber-200 rounded-lg text-amber-800 text-xs font-medium">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>
            You are {Math.abs(remainingCalories).toLocaleString(undefined, { maximumFractionDigits: 0 })} kcal over your daily target.
          </span>
        </div>
      )}
    </div>
  );
};
