import React, { useState, useEffect, useCallback } from 'react';
import { toast } from 'sonner';
import {
  ChevronLeft,
  ChevronRight,
  Calendar,
  RotateCw,
  Plus,
  Trash2,
  Coffee,
  Croissant,
  Sun,
  Cookie,
  UtensilsCrossed,
} from 'lucide-react';
import { foodLogApi } from '../services/api';
import { AddFoodModal } from '../components/AddFoodModal';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { ErrorState, SkeletonBlock } from '../components/PageState';
import type { DailySummary, FoodLogItem, MealType } from '../types';

const formatLocalDate = (date: Date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const formatReadableDate = (dateStr: string) => {
  const d = new Date(`${dateStr}T00:00:00`);
  return d.toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
};

export const FoodLogPage: React.FC = () => {
  const getTodayString = () => formatLocalDate();

  const [currentDate, setCurrentDate] = useState<string>(getTodayString());
  const [summary, setSummary] = useState<DailySummary | null>(null);
  const [logs, setLogs] = useState<FoodLogItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [hasError, setHasError] = useState<boolean>(false);

  const [isAddFoodOpen, setIsAddFoodOpen] = useState<boolean>(false);
  const [activeMealType, setActiveMealType] = useState<MealType>('BREAKFAST');
  const [itemToDelete, setItemToDelete] = useState<FoodLogItem | null>(null);

  useEffect(() => {
    document.title = 'Food Log — CalTrack';
  }, []);

  const fetchData = useCallback(async (showToast = false) => {
    try {
      setIsLoading(true);
      setHasError(false);
      const [summaryData, logsData] = await Promise.all([
        foodLogApi.getDailySummary(currentDate),
        foodLogApi.getUserLogs(currentDate),
      ]);
      setSummary(summaryData);
      setLogs(logsData);
      if (showToast) {
        toast.success('Food log updated');
      }
    } catch (err) {
      console.error('Failed to load food logs:', err);
      setHasError(true);
      toast.error('Failed to load food logs.');
    } finally {
      setIsLoading(false);
    }
  }, [currentDate]);

  useEffect(() => {
    fetchData();
    const handleLogged = () => fetchData();
    window.addEventListener('caltrack-food-logged', handleLogged);
    return () => window.removeEventListener('caltrack-food-logged', handleLogged);
  }, [fetchData]);

  const handlePrevDay = () => {
    const d = new Date(`${currentDate}T00:00:00`);
    d.setDate(d.getDate() - 1);
    setCurrentDate(formatLocalDate(d));
  };

  const handleNextDay = () => {
    const d = new Date(`${currentDate}T00:00:00`);
    d.setDate(d.getDate() + 1);
    setCurrentDate(formatLocalDate(d));
  };

  const handleToday = () => {
    setCurrentDate(getTodayString());
  };

  const handleConfirmDelete = async () => {
    if (!itemToDelete) return;
    try {
      await foodLogApi.deleteLog(itemToDelete.id);
      toast.success(`Removed ${itemToDelete.foodName}`);
      await fetchData();
    } catch (err) {
      console.error('Failed to delete log:', err);
      toast.error('Could not delete food item. Please try again.');
      throw err;
    }
  };

  const openAddFood = (mealType: MealType = 'BREAKFAST') => {
    setActiveMealType(mealType);
    setIsAddFoodOpen(true);
  };

  const mealCategories: {
    type: MealType;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { type: 'BREAKFAST', label: 'Breakfast', icon: Coffee },
    { type: 'BRUNCH', label: 'Brunch', icon: Croissant },
    { type: 'LUNCH', label: 'Lunch', icon: Sun },
    { type: 'SNACKS', label: 'Snacks', icon: Cookie },
    { type: 'DINNER', label: 'Dinner', icon: UtensilsCrossed },
  ];

  const isToday = currentDate === getTodayString();

  return (
    <div className="ct-container py-6 sm:py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Food log
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Review and log your meals for any day.
          </p>
        </div>

        {/* Date Controls + Primary Action */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center bg-white border border-slate-200 rounded-lg p-1 gap-1">
            <button
              type="button"
              onClick={handlePrevDay}
              aria-label="Previous day"
              className="min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-[36px] flex items-center justify-center rounded-md text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            {/* Consistent readable date trigger wrapping native date input */}
            <div className="relative flex items-center gap-2 px-3 min-h-[44px] sm:min-h-[36px] rounded-md hover:bg-slate-50 focus-within:outline-2 focus-within:outline-green-700">
              <Calendar className="w-4 h-4 text-green-700 shrink-0 pointer-events-none" />
              <span className="text-sm font-semibold text-slate-900 whitespace-nowrap pointer-events-none">
                {formatReadableDate(currentDate)}
              </span>
              {isToday && (
                <span className="text-xs font-semibold text-green-800 bg-green-50 border border-green-200 px-2 py-0.5 rounded-full pointer-events-none">
                  Today
                </span>
              )}
              <input
                type="date"
                aria-label="Select date"
                value={currentDate}
                onChange={(e) => e.target.value && setCurrentDate(e.target.value)}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
            </div>

            <button
              type="button"
              onClick={handleNextDay}
              aria-label="Next day"
              className="min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-[36px] flex items-center justify-center rounded-md text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {!isToday && (
            <button
              type="button"
              onClick={handleToday}
              className="min-h-[44px] sm:min-h-[38px] px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors"
            >
              Jump to today
            </button>
          )}

          <button
            type="button"
            onClick={() => fetchData(true)}
            disabled={isLoading}
            aria-label="Refresh food log"
            className="min-h-[44px] min-w-[44px] sm:min-h-[38px] sm:min-w-[38px] flex items-center justify-center rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 transition-colors"
          >
            <RotateCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-green-700' : ''}`} />
          </button>

          <button
            type="button"
            onClick={() => openAddFood('BREAKFAST')}
            className="ct-btn ct-btn-compact inline-flex items-center gap-1.5 px-4 py-2 bg-green-700 hover:bg-green-800 text-white text-sm font-semibold transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Log food</span>
          </button>
        </div>
      </div>

      {/* Loading Skeleton */}
      {isLoading && !summary && !hasError ? (
        <div className="space-y-4">
          <div className="ct-card p-5 grid grid-cols-2 sm:grid-cols-4 gap-3">
            <SkeletonBlock className="h-16" />
            <SkeletonBlock className="h-16" />
            <SkeletonBlock className="h-16" />
            <SkeletonBlock className="h-16" />
          </div>
          <SkeletonBlock className="h-32" />
          <SkeletonBlock className="h-32" />
        </div>
      ) : hasError && !summary ? (
        <ErrorState
          message="Could not load food logs for this date."
          onRetry={() => fetchData(true)}
        />
      ) : (
        <>
          {/* Day Totals Strip */}
          <div className="ct-card p-4 sm:p-5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <span className="text-xs font-medium text-slate-600 block">Calories</span>
                <span className="text-lg font-bold text-slate-900 mt-0.5 block tabular-nums">
                  {summary?.consumedCalories?.toFixed(0) || '0'}{' '}
                  <span className="text-xs font-normal text-slate-600">kcal</span>
                </span>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <span className="text-xs font-medium text-slate-600 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-sky-600" aria-hidden="true" />
                  Protein
                </span>
                <span className="text-lg font-bold text-slate-900 mt-0.5 block tabular-nums">
                  {summary?.totalProteinGrams?.toFixed(1) || '0.0'}{' '}
                  <span className="text-xs font-normal text-slate-600">g</span>
                </span>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <span className="text-xs font-medium text-slate-600 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-amber-500" aria-hidden="true" />
                  Carbs
                </span>
                <span className="text-lg font-bold text-slate-900 mt-0.5 block tabular-nums">
                  {summary?.totalCarbsGrams?.toFixed(1) || '0.0'}{' '}
                  <span className="text-xs font-normal text-slate-600">g</span>
                </span>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <span className="text-xs font-medium text-slate-600 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-violet-600" aria-hidden="true" />
                  Fat
                </span>
                <span className="text-lg font-bold text-slate-900 mt-0.5 block tabular-nums">
                  {summary?.totalFatGrams?.toFixed(1) || '0.0'}{' '}
                  <span className="text-xs font-normal text-slate-600">g</span>
                </span>
              </div>
            </div>
          </div>

          {/* Empty State or Meal Sections */}
          {logs.length === 0 ? (
            <div className="ct-card p-8 sm:p-12 text-center space-y-3">
              <div className="w-12 h-12 mx-auto rounded-xl bg-green-50 border border-green-200 text-green-700 flex items-center justify-center">
                <UtensilsCrossed className="w-6 h-6" />
              </div>
              <div className="space-y-1 max-w-sm mx-auto">
                <h2 className="text-base font-bold text-slate-900">
                  No food logged for {formatReadableDate(currentDate)}
                </h2>
                <p className="text-sm text-slate-600">
                  Add a food from the catalog or pick one of your custom meals.
                </p>
              </div>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => openAddFood('BREAKFAST')}
                  className="ct-btn ct-btn-compact inline-flex items-center gap-1.5 px-5 py-2.5 bg-green-700 hover:bg-green-800 text-white text-sm font-semibold transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>Log food</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {mealCategories.map((cat) => {
                const Icon = cat.icon;
                const mealLogs = logs.filter((l) => l.mealType === cat.type);
                const mealCalories = mealLogs.reduce((sum, item) => sum + (item.calories || 0), 0);
                const mealProtein = mealLogs.reduce((sum, item) => sum + (item.proteinGrams || 0), 0);
                const mealCarbs = mealLogs.reduce((sum, item) => sum + (item.carbsGrams || 0), 0);
                const mealFat = mealLogs.reduce((sum, item) => sum + (item.fatGrams || 0), 0);

                return (
                  <section key={cat.type} className="ct-card p-4 sm:p-5">
                    <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-200">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-lg bg-slate-100 border border-slate-200 text-slate-700 flex items-center justify-center shrink-0">
                          <Icon className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h2 className="text-sm sm:text-base font-bold text-slate-900">
                              {cat.label}
                            </h2>
                            {mealCalories > 0 && (
                              <span className="px-2 py-0.5 rounded-full bg-green-50 border border-green-200 text-green-800 font-semibold text-xs tabular-nums">
                                {mealCalories.toFixed(0)} kcal
                              </span>
                            )}
                          </div>
                          {mealCalories > 0 && (
                            <p className="text-xs text-slate-600 mt-0.5 tabular-nums">
                              P {mealProtein.toFixed(1)}g · C {mealCarbs.toFixed(1)}g · F {mealFat.toFixed(1)}g
                            </p>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => openAddFood(cat.type)}
                        className="min-h-[44px] sm:min-h-[36px] inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add</span>
                      </button>
                    </div>

                    {mealLogs.length > 0 ? (
                      <div className="divide-y divide-slate-100 mt-1">
                        {mealLogs.map((item) => (
                          <div
                            key={item.id}
                            className="py-3 flex items-center justify-between gap-3"
                          >
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-slate-900 truncate">
                                {item.foodName}
                              </p>
                              <p className="text-xs text-slate-600 mt-0.5 tabular-nums">
                                <span className="font-semibold text-slate-800">{item.amount}g</span>
                                {' · '}P {item.proteinGrams.toFixed(1)}g
                                {' · '}C {item.carbsGrams.toFixed(1)}g
                                {' · '}F {item.fatGrams.toFixed(1)}g
                              </p>
                            </div>

                            <div className="flex items-center gap-3 shrink-0">
                              <span className="text-sm font-bold text-slate-900 tabular-nums">
                                {item.calories.toFixed(0)}{' '}
                                <span className="text-xs font-normal text-slate-600">kcal</span>
                              </span>

                              <button
                                type="button"
                                onClick={() => setItemToDelete(item)}
                                aria-label={`Remove ${item.foodName}`}
                                className="min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-[36px] flex items-center justify-center rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="py-3 text-sm text-slate-600">
                        Nothing logged for {cat.label.toLowerCase()}.
                      </p>
                    )}
                  </section>
                );
              })}
            </div>
          )}
        </>
      )}

      <AddFoodModal
        isOpen={isAddFoodOpen}
        onClose={() => setIsAddFoodOpen(false)}
        onSuccess={() => fetchData(false)}
        initialMealType={activeMealType}
      />

      <ConfirmDialog
        isOpen={itemToDelete !== null}
        onClose={() => setItemToDelete(null)}
        onConfirm={handleConfirmDelete}
        title="Remove food item?"
        description={
          itemToDelete
            ? `Remove "${itemToDelete.foodName}" (${itemToDelete.calories.toFixed(0)} kcal) from ${formatReadableDate(currentDate)}?`
            : ''
        }
        confirmLabel="Remove"
        variant="danger"
      />
    </div>
  );
};
