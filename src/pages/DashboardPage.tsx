import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import {
  Activity,
  ChevronRight,
  Coffee,
  Cookie,
  Croissant,
  Plus,
  RotateCw,
  Sun,
  Utensils,
  UtensilsCrossed,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { foodLogApi } from '../services/api';
import { CalorieRing } from '../components/CalorieRing';
import { MacroCard } from '../components/MacroCard';
import { AddFoodModal } from '../components/AddFoodModal';
import { ErrorState, SkeletonBlock } from '../components/PageState';
import type { DailySummary, FoodLogItem, MealType } from '../types';

const getLocalDateString = (date: Date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const DashboardPage: React.FC = () => {
  const { profile, username } = useAuth();

  const [summary, setSummary] = useState<DailySummary | null>(null);
  const [todayLogs, setTodayLogs] = useState<FoodLogItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [hasError, setHasError] = useState<boolean>(false);
  const [isAddFoodOpen, setIsAddFoodOpen] = useState<boolean>(false);
  const [addFoodDate, setAddFoodDate] = useState<string>(() => getLocalDateString());

  useEffect(() => {
    document.title = 'Dashboard — CalTrack';
  }, []);

  const fetchOverview = useCallback(async (isManualRefresh = false) => {
    const todayStr = getLocalDateString();
    try {
      setIsLoading(true);
      setHasError(false);
      const [sumData, logsData] = await Promise.all([
        foodLogApi.getDailySummary(todayStr),
        foodLogApi.getUserLogs(todayStr),
      ]);
      setSummary(sumData);
      setTodayLogs(logsData);
      if (isManualRefresh) {
        toast.success('Overview updated');
      }
    } catch (err) {
      console.error('Failed to load dashboard:', err);
      setHasError(true);
      toast.error('Failed to load today’s overview.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOverview();
    const handleLogged = () => fetchOverview();
    window.addEventListener('caltrack-food-logged', handleLogged);
    return () => window.removeEventListener('caltrack-food-logged', handleLogged);
  }, [fetchOverview]);

  const totalCalories = summary?.consumedCalories || 0;
  const targetCalories = summary?.targetCalories || profile?.targetCalories || 2000;
  const remainingCalories = summary?.remainingCalories ?? targetCalories - totalCalories;

  const mealBuckets: { type: MealType; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { type: 'BREAKFAST', label: 'Breakfast', icon: Coffee },
    { type: 'BRUNCH', label: 'Brunch', icon: Croissant },
    { type: 'LUNCH', label: 'Lunch', icon: Sun },
    { type: 'SNACKS', label: 'Snacks', icon: Cookie },
    { type: 'DINNER', label: 'Dinner', icon: UtensilsCrossed },
  ];

  const getBmiLabel = (bmi: number) => {
    if (bmi < 18.5) return 'Underweight';
    if (bmi < 25) return 'Normal';
    if (bmi < 30) return 'Overweight';
    return 'Obese';
  };

  return (
    <div className="ct-container py-6 sm:py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Welcome back, {profile?.fullName || username}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Your calorie target, macros, and logged meals for today.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => fetchOverview(true)}
            disabled={isLoading}
            aria-label="Refresh overview"
            className="min-h-[44px] min-w-[44px] sm:min-h-[38px] sm:min-w-[38px] flex items-center justify-center rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 transition-colors"
          >
            <RotateCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-green-700' : ''}`} />
          </button>
          <button
            type="button"
            onClick={() => {
              setAddFoodDate(getLocalDateString());
              setIsAddFoodOpen(true);
            }}
            className="ct-btn ct-btn-compact inline-flex items-center gap-1.5 px-4 py-2 bg-green-700 hover:bg-green-800 text-white text-sm font-semibold transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Log food</span>
          </button>
        </div>
      </div>

      {/* Loading Skeleton */}
      {isLoading && !summary && !hasError ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 ct-card p-6 space-y-4">
              <SkeletonBlock className="h-5 w-36" />
              <div className="flex flex-col sm:flex-row items-center gap-6 py-4">
                <SkeletonBlock className="w-52 h-52 rounded-full shrink-0" />
                <div className="w-full space-y-3">
                  <SkeletonBlock className="h-20 w-full" />
                  <SkeletonBlock className="h-20 w-full" />
                </div>
              </div>
            </div>
            <div className="lg:col-span-5 space-y-4">
              <div className="ct-card p-5 space-y-4">
                <SkeletonBlock className="h-5 w-32" />
                <div className="grid grid-cols-3 gap-3">
                  <SkeletonBlock className="h-20" />
                  <SkeletonBlock className="h-20" />
                  <SkeletonBlock className="h-20" />
                </div>
                <SkeletonBlock className="h-3 w-full" />
              </div>
              <div className="ct-card p-5 space-y-3">
                <SkeletonBlock className="h-5 w-40" />
                <div className="grid grid-cols-2 gap-3">
                  <SkeletonBlock className="h-16" />
                  <SkeletonBlock className="h-16" />
                </div>
              </div>
            </div>
          </div>
          <div className="ct-card p-5 space-y-3">
            <SkeletonBlock className="h-5 w-32" />
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              <SkeletonBlock className="h-16" />
              <SkeletonBlock className="h-16" />
              <SkeletonBlock className="h-16" />
              <SkeletonBlock className="h-16" />
              <SkeletonBlock className="h-16" />
            </div>
          </div>
        </div>
      ) : hasError && !summary ? (
        <ErrorState
          message="Could not load today’s summary and meal counts."
          onRetry={() => fetchOverview(true)}
        />
      ) : (
        <>
          {/* Hero: Calories Ring + Compact Macros + Secondary Biometrics */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-7">
              <CalorieRing
                targetCalories={targetCalories}
                consumedCalories={totalCalories}
                remainingCalories={remainingCalories}
              />
            </div>

            <div className="lg:col-span-5 flex flex-col gap-6">
              <MacroCard
                proteinGrams={summary?.totalProteinGrams || 0}
                carbsGrams={summary?.totalCarbsGrams || 0}
                fatGrams={summary?.totalFatGrams || 0}
              />

              {/* Smaller Secondary Health & Biometrics Card */}
              <div className="ct-card p-5 flex-1 flex flex-col justify-between space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Activity className="w-4 h-4 text-green-700" />
                    <h2 className="text-sm font-bold text-slate-900">Body metrics</h2>
                  </div>
                  <Link
                    to="/profile"
                    className="text-xs font-semibold text-green-700 hover:text-green-800 inline-flex items-center gap-0.5 hover:underline min-h-[44px] sm:min-h-0"
                  >
                    <span>Edit profile</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                    <span className="text-xs font-medium text-slate-600 block">BMI</span>
                    <div className="mt-1 flex items-center gap-2 flex-wrap">
                      <span className="text-xl font-bold text-slate-900 tabular-nums">
                        {profile?.bmi ? profile.bmi.toFixed(1) : '—'}
                      </span>
                      {profile?.bmi && (
                        <span className="text-xs font-semibold text-green-800 bg-green-50 border border-green-200 px-2 py-0.5 rounded-full">
                          {getBmiLabel(profile.bmi)}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                    <span className="text-xs font-medium text-slate-600 block">
                      Maintenance calories
                    </span>
                    <div className="mt-1 flex items-baseline gap-1">
                      <span className="text-xl font-bold text-slate-900 tabular-nums">
                        {profile?.targetCalories ? profile.targetCalories.toLocaleString() : '—'}
                      </span>
                      <span className="text-xs text-slate-600">kcal</span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                  <span>
                    Weight:{' '}
                    <strong className="text-slate-900">
                      {profile?.weightKg ? `${profile.weightKg} kg` : 'Not set'}
                    </strong>
                  </span>
                  <span>
                    Height:{' '}
                    <strong className="text-slate-900">
                      {profile?.heightCm ? `${profile.heightCm} cm` : 'Not set'}
                    </strong>
                  </span>
                  <span>
                    Activity:{' '}
                    <strong className="text-slate-900 capitalize">
                      {profile?.activityLevel?.replace(/_/g, ' ').toLowerCase() || 'Not set'}
                    </strong>
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Today's Meals Breakdown (all 5 meal types including Brunch) */}
          <div className="ct-card p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Utensils className="w-4 h-4 text-green-700" />
                <div>
                  <h2 className="text-sm font-bold text-slate-900">Today&apos;s meals</h2>
                  <p className="text-xs text-slate-600">
                    {todayLogs.length} {todayLogs.length === 1 ? 'item' : 'items'} logged today
                  </p>
                </div>
              </div>
              <Link
                to="/food-log"
                className="min-h-[44px] sm:min-h-[36px] px-3 inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors"
              >
                <span>View food log</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {mealBuckets.map((meal) => {
                const Icon = meal.icon;
                const count = todayLogs.filter((item) => item.mealType === meal.type).length;
                return (
                  <div
                    key={meal.type}
                    className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2">
                      <Icon className="w-4 h-4 text-slate-600" />
                      <span className="text-xs font-semibold text-slate-700">{meal.label}</span>
                    </div>
                    <span className="text-base font-bold text-slate-900 tabular-nums">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}

      <AddFoodModal
        isOpen={isAddFoodOpen}
        onClose={() => setIsAddFoodOpen(false)}
        onSuccess={() => fetchOverview(false)}
        logDate={addFoodDate}
      />
    </div>
  );
};
