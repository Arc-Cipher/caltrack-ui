import React from 'react';
import { Dumbbell, Wheat, Droplets } from 'lucide-react';

interface MacroCardProps {
  type: 'protein' | 'carbs' | 'fat';
  grams: number;
  totalCalories: number;
}

export const MacroCard: React.FC<MacroCardProps> = ({ type, grams, totalCalories }) => {
  const configs = {
    protein: {
      title: 'Protein',
      icon: Dumbbell,
      caloriesPerGram: 4,
      textColor: 'text-blue-700',
      badgeBg: 'bg-blue-50 text-blue-800 border-blue-200/70',
      iconBg: 'bg-blue-100/60 text-blue-700',
      barColor: 'bg-blue-600',
    },
    carbs: {
      title: 'Carbohydrates',
      icon: Wheat,
      caloriesPerGram: 4,
      textColor: 'text-amber-800',
      badgeBg: 'bg-amber-50 text-amber-900 border-amber-200/70',
      iconBg: 'bg-amber-100/60 text-amber-700',
      barColor: 'bg-amber-500',
    },
    fat: {
      title: 'Healthy Fats',
      icon: Droplets,
      caloriesPerGram: 9,
      textColor: 'text-rose-700',
      badgeBg: 'bg-rose-50 text-rose-800 border-rose-200/70',
      iconBg: 'bg-rose-100/60 text-rose-700',
      barColor: 'bg-rose-500',
    },
  };

  const config = configs[type];
  const Icon = config.icon;
  const macroCalories = grams * config.caloriesPerGram;
  const percentageOfTotal = totalCalories > 0 ? Math.min(Math.round((macroCalories / totalCalories) * 100), 100) : 0;

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2.5">
          <div className={`p-2 rounded-xl ${config.iconBg}`}>
            <Icon className="w-4 h-4" />
          </div>
          <div>
            <h4 className="font-semibold text-xs text-slate-800 uppercase tracking-wider">
              {config.title}
            </h4>
            <span className="text-[11px] text-slate-400 font-medium">
              {config.caloriesPerGram} kcal/g
            </span>
          </div>
        </div>

        <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${config.badgeBg}`}>
          {percentageOfTotal}%
        </span>
      </div>

      <div className="mt-4">
        <div className="flex items-baseline space-x-1">
          <span className="text-2xl font-black text-slate-900 tracking-tight">
            {grams.toFixed(1)}
          </span>
          <span className="text-xs text-slate-500 font-medium">g</span>
        </div>
        <div className="text-xs text-slate-500 mt-0.5">
          {macroCalories.toFixed(0)} kcal
        </div>
      </div>

      {/* Subtle modern progress bar */}
      <div className="w-full bg-slate-100 rounded-full h-1.5 mt-3 overflow-hidden">
        <div
          className={`h-full ${config.barColor} transition-all duration-500 rounded-full`}
          style={{ width: `${percentageOfTotal}%` }}
        />
      </div>
    </div>
  );
};
