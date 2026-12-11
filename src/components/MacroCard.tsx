import React from 'react';

interface MacroSummaryRowProps {
  proteinGrams: number;
  carbsGrams: number;
  fatGrams: number;
}

export const MacroCard: React.FC<MacroSummaryRowProps> = ({
  proteinGrams,
  carbsGrams,
  fatGrams,
}) => {
  const proteinKcal = proteinGrams * 4;
  const carbsKcal = carbsGrams * 4;
  const fatKcal = fatGrams * 9;
  const totalMacroKcal = proteinKcal + carbsKcal + fatKcal;

  const proteinPct = totalMacroKcal > 0 ? Math.round((proteinKcal / totalMacroKcal) * 100) : 0;
  const carbsPct = totalMacroKcal > 0 ? Math.round((carbsKcal / totalMacroKcal) * 100) : 0;
  const fatPct = totalMacroKcal > 0 ? Math.round((fatKcal / totalMacroKcal) * 100) : 0;

  const items = [
    {
      label: 'Protein',
      grams: proteinGrams,
      kcal: proteinKcal,
      pct: proteinPct,
      dotColor: 'bg-sky-600',
      barColor: 'bg-sky-600',
    },
    {
      label: 'Carbs',
      grams: carbsGrams,
      kcal: carbsKcal,
      pct: carbsPct,
      dotColor: 'bg-amber-500',
      barColor: 'bg-amber-500',
    },
    {
      label: 'Fat',
      grams: fatGrams,
      kcal: fatKcal,
      pct: fatPct,
      dotColor: 'bg-violet-600',
      barColor: 'bg-violet-600',
    },
  ];

  return (
    <div className="ct-card p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-bold text-slate-900">Macronutrients</h2>
        <span className="text-xs text-slate-600">
          % of macro-derived calories ({Math.round(totalMacroKcal).toLocaleString()} kcal)
        </span>
      </div>

      {/* Compact 3-column macro row */}
      <div className="grid grid-cols-3 gap-3">
        {items.map((item) => (
          <div key={item.label} className="p-3 rounded-lg bg-slate-50 border border-slate-200">
            <div className="flex items-center justify-between gap-1">
              <div className="flex items-center gap-1.5">
                <span className={`w-2 h-2 rounded-full ${item.dotColor}`} aria-hidden="true" />
                <span className="text-xs font-semibold text-slate-700">{item.label}</span>
              </div>
              <span className="text-xs font-semibold text-slate-700 tabular-nums">
                {totalMacroKcal > 0 ? `${item.pct}%` : '—'}
              </span>
            </div>
            <div className="mt-1.5 flex items-baseline gap-1">
              <span className="text-lg sm:text-xl font-bold text-slate-900 tabular-nums">
                {item.grams.toFixed(1)}
              </span>
              <span className="text-xs text-slate-600">g</span>
            </div>
            <p className="text-xs text-slate-600 mt-0.5 tabular-nums">
              {Math.round(item.kcal)} kcal
            </p>
          </div>
        ))}
      </div>

      {/* Consistent Macro Distribution Bar (same macro-derived kcal denominator) */}
      <div>
        <div className="w-full h-2.5 rounded-full overflow-hidden flex bg-slate-100">
          {totalMacroKcal > 0 ? (
            <>
              <div
                className="bg-sky-600 transition-all duration-500"
                style={{ width: `${proteinPct}%` }}
                title={`Protein: ${proteinPct}%`}
              />
              <div
                className="bg-amber-500 transition-all duration-500"
                style={{ width: `${carbsPct}%` }}
                title={`Carbs: ${carbsPct}%`}
              />
              <div
                className="bg-violet-600 transition-all duration-500"
                style={{ width: `${fatPct}%` }}
                title={`Fat: ${fatPct}%`}
              />
            </>
          ) : (
            <div className="w-full bg-slate-200" />
          )}
        </div>
      </div>
    </div>
  );
};
