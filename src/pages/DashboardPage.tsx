import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { foodLogApi } from '../services/api';
import { CalorieRing } from '../components/CalorieRing';
import { MacroCard } from '../components/MacroCard';
import { AddFoodModal } from '../components/AddFoodModal';
import { 
  HeartPulse, 
  ArrowRight, 
  Plus, 
  Activity, 
  Scale, 
  Utensils, 
  BookOpen, 
  RotateCw,
  Sparkles,
  ChevronRight
} from 'lucide-react';
import type { DailySummary, FoodLogItem } from '../types';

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
  const [isAddFoodOpen, setIsAddFoodOpen] = useState<boolean>(false);

  const fetchOverview = useCallback(async () => {
    const todayStr = getLocalDateString();
    try {
      setIsLoading(true);
      const [sumData, logsData] = await Promise.all([
        foodLogApi.getDailySummary(todayStr),
        foodLogApi.getUserLogs(todayStr),
      ]);
      setSummary(sumData);
      setTodayLogs(logsData);
    } catch (err) {
      console.error('Failed to load dashboard:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOverview();
    window.addEventListener('caltrack-food-logged', fetchOverview);
    return () => window.removeEventListener('caltrack-food-logged', fetchOverview);
  }, [fetchOverview]);

  const totalCalories = summary?.consumedCalories || 0;
  const targetCalories = summary?.targetCalories || 2000;
  const remainingCalories = summary?.remainingCalories ?? targetCalories;

  // Caloric distribution
  const proteinCals = (summary?.totalProteinGrams || 0) * 4;
  const carbsCals = (summary?.totalCarbsGrams || 0) * 4;
  const fatCals = (summary?.totalFatGrams || 0) * 9;
  const totalMacroCals = proteinCals + carbsCals + fatCals || 1;

  const proteinPct = Math.round((proteinCals / totalMacroCals) * 100);
  const carbsPct = Math.round((carbsCals / totalMacroCals) * 100);
  const fatPct = Math.round((fatCals / totalMacroCals) * 100);

  // Grouped meal counts for today
  const breakfastCount = todayLogs.filter((l) => l.mealType === 'BREAKFAST').length;
  const lunchCount = todayLogs.filter((l) => l.mealType === 'LUNCH').length;
  const dinnerCount = todayLogs.filter((l) => l.mealType === 'DINNER').length;
  const snackCount = todayLogs.filter((l) => l.mealType === 'SNACKS' || l.mealType === 'BRUNCH').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 sm:space-y-8 animate-in fade-in duration-200">
      {/* Welcome & Status Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200/80">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200/60 inline-flex items-center gap-1 mb-1">
            <HeartPulse className="w-3 h-3 text-emerald-600" />
            Daily Health Overview
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Welcome back, {profile?.fullName || username}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Here is your metabolic balance and nutritional intake for today.
          </p>
        </div>

        <div className="flex items-center space-x-2 self-start sm:self-auto">
          <button
            onClick={fetchOverview}
            disabled={isLoading}
            className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-500 hover:text-slate-800 transition-colors shadow-xs"
            title="Refresh overview"
          >
            <RotateCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-emerald-600' : ''}`} />
          </button>
          <button
            onClick={() => setIsAddFoodOpen(true)}
            className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white text-xs sm:text-sm font-bold shadow-xs transition-all"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Log Food</span>
          </button>
        </div>
      </div>

      {/* Hero Overview Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Calorie Balance Widget */}
        <div className="lg:col-span-5">
          <CalorieRing
            targetCalories={targetCalories}
            consumedCalories={totalCalories}
            remainingCalories={remainingCalories}
          />
        </div>

        {/* Macro Nutrient Cards & Distribution */}
        <div className="lg:col-span-7 flex flex-col justify-between space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-1">
            <MacroCard
              type="protein"
              grams={summary?.totalProteinGrams || 0}
              totalCalories={totalCalories}
            />
            <MacroCard
              type="carbs"
              grams={summary?.totalCarbsGrams || 0}
              totalCalories={totalCalories}
            />
            <MacroCard
              type="fat"
              grams={summary?.totalFatGrams || 0}
              totalCalories={totalCalories}
            />
          </div>

          {/* Macro Distribution Ratio Bar */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="font-semibold text-slate-700">Macro Calorie Distribution</span>
              <span className="text-slate-400 font-medium">Split of logged energy</span>
            </div>

            {/* Split Bar */}
            <div className="w-full h-3 rounded-full overflow-hidden flex bg-slate-100">
              <div
                className="bg-blue-600 transition-all duration-500"
                style={{ width: `${totalCalories > 0 ? proteinPct : 33}%` }}
                title={`Protein: ${proteinPct}%`}
              />
              <div
                className="bg-amber-500 transition-all duration-500"
                style={{ width: `${totalCalories > 0 ? carbsPct : 34}%` }}
                title={`Carbs: ${carbsPct}%`}
              />
              <div
                className="bg-rose-500 transition-all duration-500"
                style={{ width: `${totalCalories > 0 ? fatPct : 33}%` }}
                title={`Fat: ${fatPct}%`}
              />
            </div>

            <div className="flex items-center justify-between mt-2.5 text-xs">
              <div className="flex items-center space-x-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
                <span className="text-slate-600 font-medium">Protein {totalCalories > 0 ? `${proteinPct}%` : '---'}</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                <span className="text-slate-600 font-medium">Carbs {totalCalories > 0 ? `${carbsPct}%` : '---'}</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                <span className="text-slate-600 font-medium">Fat {totalCalories > 0 ? `${fatPct}%` : '---'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Two Column Section: Today's Meals Quick Jump & Health Biometrics Snapshot */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Meals Diary Snapshot */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
                  <Utensils className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900">Today's Food Diary</h3>
                  <p className="text-xs text-slate-500">{todayLogs.length} items recorded today</p>
                </div>
              </div>
              <Link
                to="/food-log"
                className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 flex items-center space-x-1 hover:underline"
              >
                <span>View Full Log</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Quick counters */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-4 text-center">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] uppercase font-bold text-slate-400">Breakfast</span>
                <p className="text-base font-extrabold text-slate-800 mt-0.5">{breakfastCount}</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] uppercase font-bold text-slate-400">Lunch</span>
                <p className="text-base font-extrabold text-slate-800 mt-0.5">{lunchCount}</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] uppercase font-bold text-slate-400">Dinner</span>
                <p className="text-base font-extrabold text-slate-800 mt-0.5">{dinnerCount}</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] uppercase font-bold text-slate-400">Snacks</span>
                <p className="text-base font-extrabold text-slate-800 mt-0.5">{snackCount}</p>
              </div>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
            <span className="text-xs text-slate-500">Need to record your breakfast, lunch or snack?</span>
            <Link
              to="/food-log"
              className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-xs rounded-lg transition-colors flex items-center space-x-1"
            >
              <span>Go to Food Log</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Biometrics & Clinical Metrics Snapshot */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
                  <Activity className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900">Health & Biometrics</h3>
                  <p className="text-xs text-slate-500">Metabolic indicators</p>
                </div>
              </div>
              <Link
                to="/profile"
                className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 flex items-center space-x-1 hover:underline"
              >
                <span>Edit Profile</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-3 mt-4">
              <div className="p-3.5 bg-slate-50 border border-slate-100 rounded-xl">
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
                  Body Mass Index
                </span>
                <div className="flex items-baseline space-x-2 mt-1">
                  <span className="text-2xl font-black text-slate-900">
                    {profile?.bmi ? profile.bmi.toFixed(1) : '---'}
                  </span>
                  {profile?.bmi && (
                    <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-100/60 px-2 py-0.5 rounded-full">
                      {profile.bmi < 18.5 ? 'Underweight' : profile.bmi < 25 ? 'Normal' : profile.bmi < 30 ? 'Overweight' : 'Obese'}
                    </span>
                  )}
                </div>
              </div>

              <div className="p-3.5 bg-slate-50 border border-slate-100 rounded-xl">
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
                  Maintenance BMR
                </span>
                <div className="flex items-baseline space-x-1 mt-1">
                  <span className="text-2xl font-black text-slate-900">
                    {profile?.targetCalories ? profile.targetCalories : '---'}
                  </span>
                  <span className="text-xs text-slate-500 font-medium">kcal</span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Weight: <strong className="text-slate-800">{profile?.weightKg ? `${profile.weightKg} kg` : 'Not set'}</strong></span>
            <span>Height: <strong className="text-slate-800">{profile?.heightCm ? `${profile.heightCm} cm` : 'Not set'}</strong></span>
            <span>Activity: <strong className="text-slate-800 capitalize">{profile?.activityLevel?.replace('_', ' ').toLowerCase() || 'Standard'}</strong></span>
          </div>
        </div>
      </div>

      {/* Add Food Modal */}
      <AddFoodModal
        isOpen={isAddFoodOpen}
        onClose={() => setIsAddFoodOpen(false)}
        onSuccess={fetchOverview}
      />
    </div>
  );
};
