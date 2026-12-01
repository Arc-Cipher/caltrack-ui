import React, { useState, useEffect, useCallback } from 'react';
import { 
  ChevronLeft, 
  ChevronRight, 
  Calendar, 
  RotateCw, 
  Plus, 
  Trash2, 
  BookOpen, 
  Utensils, 
  Loader2,
  Clock
} from 'lucide-react';
import { foodLogApi } from '../services/api';
import { AddFoodModal } from '../components/AddFoodModal';
import type { DailySummary, FoodLogItem, MealType } from '../types';

const formatLocalDate = (date: Date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const FoodLogPage: React.FC = () => {
  const getTodayString = () => formatLocalDate();

  const [currentDate, setCurrentDate] = useState<string>(getTodayString());
  const [summary, setSummary] = useState<DailySummary | null>(null);
  const [logs, setLogs] = useState<FoodLogItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isDeleting, setIsDeleting] = useState<number | null>(null);

  // Add Food Modal state
  const [isAddFoodOpen, setIsAddFoodOpen] = useState<boolean>(false);
  const [activeMealType, setActiveMealType] = useState<MealType>('BREAKFAST');

  const fetchData = useCallback(async () => {
    try {
      setIsLoading(true);
      const [summaryData, logsData] = await Promise.all([
        foodLogApi.getDailySummary(currentDate),
        foodLogApi.getUserLogs(currentDate),
      ]);
      setSummary(summaryData);
      setLogs(logsData);
    } catch (err) {
      console.error('Failed to load food logs:', err);
    } finally {
      setIsLoading(false);
    }
  }, [currentDate]);

  useEffect(() => {
    fetchData();
    window.addEventListener('caltrack-food-logged', fetchData);
    return () => window.removeEventListener('caltrack-food-logged', fetchData);
  }, [fetchData]);

  const handlePrevDay = () => {
    const d = new Date(currentDate + 'T00:00:00');
    d.setDate(d.getDate() - 1);
    setCurrentDate(formatLocalDate(d));
  };

  const handleNextDay = () => {
    const d = new Date(currentDate + 'T00:00:00');
    d.setDate(d.getDate() + 1);
    setCurrentDate(formatLocalDate(d));
  };

  const handleToday = () => {
    setCurrentDate(getTodayString());
  };

  const handleDeleteLog = async (id: number) => {
    if (!confirm('Are you sure you want to remove this logged item?')) return;

    try {
      setIsDeleting(id);
      await foodLogApi.deleteLog(id);
      await fetchData();
    } catch (err) {
      console.error('Failed to delete log:', err);
      alert('Could not delete item. Please try again.');
    } finally {
      setIsDeleting(null);
    }
  };

  const openAddFood = (mealType: MealType = 'BREAKFAST') => {
    setActiveMealType(mealType);
    setIsAddFoodOpen(true);
  };

  const mealCategories: { type: MealType; label: string; icon: string }[] = [
    { type: 'BREAKFAST', label: 'Breakfast', icon: '🌅' },
    { type: 'BRUNCH', label: 'Brunch', icon: '🥐' },
    { type: 'LUNCH', label: 'Lunch', icon: '🥗' },
    { type: 'SNACKS', label: 'Snacks', icon: '🍎' },
    { type: 'DINNER', label: 'Dinner', icon: '🍲' },
  ];

  const formatDateDisplay = (dateStr: string) => {
    const today = getTodayString();
    if (dateStr === today) return 'Today';
    
    const d = new Date(dateStr + 'T00:00:00');
    return d.toLocaleDateString(undefined, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 animate-in fade-in duration-200">
      {/* Date Navigator Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200/80">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200/60 inline-flex items-center gap-1 mb-1">
            <BookOpen className="w-3 h-3 text-emerald-600" />
            Clinical Meal Diary
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Daily Food Log
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            View, track, and log your individual meal intake
          </p>
        </div>

        {/* Date Selector */}
        <div className="flex items-center space-x-1.5 bg-white border border-slate-200 p-1.5 rounded-xl shadow-xs self-start sm:self-auto">
          <button
            onClick={handlePrevDay}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            title="Previous Day"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="flex items-center space-x-2 px-2 py-1">
            <Calendar className="w-4 h-4 text-emerald-600" />
            <span className="text-xs sm:text-sm font-bold text-slate-800 min-w-[90px] text-center">
              {formatDateDisplay(currentDate)}
            </span>
            <input
              type="date"
              value={currentDate}
              onChange={(e) => e.target.value && setCurrentDate(e.target.value)}
              className="bg-transparent border-none text-slate-400 text-xs cursor-pointer focus:outline-none"
            />
          </div>

          <button
            onClick={handleNextDay}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            title="Next Day"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          {currentDate !== getTodayString() && (
            <button
              onClick={handleToday}
              className="ml-1 px-2.5 py-1 text-xs font-semibold bg-emerald-50 text-emerald-800 hover:bg-emerald-100 rounded-lg transition-colors border border-emerald-200/50"
            >
              Today
            </button>
          )}

          <button
            onClick={fetchData}
            disabled={isLoading}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors ml-1"
            title="Refresh logs"
          >
            <RotateCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-emerald-600' : ''}`} />
          </button>
        </div>
      </div>

      {/* Date Nutrition Summary Banner */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-xs">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
            <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
              Consumed Calories
            </span>
            <span className="text-lg font-extrabold text-slate-900 mt-0.5 block">
              {summary?.consumedCalories?.toFixed(0) || '0'}
              <span className="text-xs font-normal text-slate-400 ml-1">kcal</span>
            </span>
          </div>

          <div className="p-3 rounded-xl bg-blue-50/60 border border-blue-100">
            <span className="text-[10px] uppercase font-bold text-blue-800 block tracking-wider">
              Total Protein
            </span>
            <span className="text-lg font-extrabold text-blue-950 mt-0.5 block">
              {summary?.totalProteinGrams?.toFixed(1) || '0.0'}
              <span className="text-xs font-normal text-blue-500 ml-1">g</span>
            </span>
          </div>

          <div className="p-3 rounded-xl bg-amber-50/60 border border-amber-100">
            <span className="text-[10px] uppercase font-bold text-amber-800 block tracking-wider">
              Total Carbs
            </span>
            <span className="text-lg font-extrabold text-amber-950 mt-0.5 block">
              {summary?.totalCarbsGrams?.toFixed(1) || '0.0'}
              <span className="text-xs font-normal text-amber-500 ml-1">g</span>
            </span>
          </div>

          <div className="p-3 rounded-xl bg-rose-50/60 border border-rose-100">
            <span className="text-[10px] uppercase font-bold text-rose-800 block tracking-wider">
              Total Fat
            </span>
            <span className="text-lg font-extrabold text-rose-950 mt-0.5 block">
              {summary?.totalFatGrams?.toFixed(1) || '0.0'}
              <span className="text-xs font-normal text-rose-500 ml-1">g</span>
            </span>
          </div>
        </div>
      </div>

      {/* Main Meal Timeline */}
      <div className="space-y-4">
        {mealCategories.map((cat) => {
          const mealLogs = logs.filter((l) => l.mealType === cat.type);
          const mealCalories = mealLogs.reduce((sum, item) => sum + (item.calories || 0), 0);
          const mealProtein = mealLogs.reduce((sum, item) => sum + (item.proteinGrams || 0), 0);
          const mealCarbs = mealLogs.reduce((sum, item) => sum + (item.carbsGrams || 0), 0);
          const mealFat = mealLogs.reduce((sum, item) => sum + (item.fatGrams || 0), 0);

          return (
            <div
              key={cat.type}
              className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-xs transition-shadow hover:shadow-sm"
            >
              {/* Category Header */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center space-x-2.5">
                  <span className="text-xl">{cat.icon}</span>
                  <div>
                    <div className="flex items-center space-x-2">
                      <h3 className="text-sm sm:text-base font-bold text-slate-900">{cat.label}</h3>
                      {mealCalories > 0 && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 font-semibold text-xs border border-emerald-200/50">
                          {mealCalories.toFixed(0)} kcal
                        </span>
                      )}
                    </div>
                    {mealCalories > 0 && (
                      <span className="text-[11px] text-slate-400 font-medium hidden sm:inline">
                        P: {mealProtein.toFixed(1)}g • C: {mealCarbs.toFixed(1)}g • F: {mealFat.toFixed(1)}g
                      </span>
                    )}
                  </div>
                </div>

                <button
                  onClick={() => openAddFood(cat.type)}
                  className="flex items-center space-x-1 text-xs font-bold text-emerald-700 hover:text-emerald-800 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 transition-colors border border-emerald-200/60"
                >
                  <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>Add {cat.label}</span>
                </button>
              </div>

              {/* Items in this Meal */}
              {mealLogs.length > 0 ? (
                <div className="divide-y divide-slate-100 mt-1">
                  {mealLogs.map((item) => (
                    <div
                      key={item.id}
                      className="py-3 flex items-center justify-between group hover:bg-slate-50 px-2 rounded-xl transition-colors"
                    >
                      <div className="min-w-0 pr-3">
                        <p className="text-sm font-semibold text-slate-800 truncate">
                          {item.foodName}
                        </p>
                        <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500 mt-0.5">
                          <span className="font-semibold text-slate-700">{item.amount}g</span>
                          <span>•</span>
                          <span className="text-blue-700">P: {item.proteinGrams.toFixed(1)}g</span>
                          <span>•</span>
                          <span className="text-amber-700">C: {item.carbsGrams.toFixed(1)}g</span>
                          <span>•</span>
                          <span className="text-rose-700">F: {item.fatGrams.toFixed(1)}g</span>
                        </div>
                      </div>

                      <div className="flex items-center space-x-3 shrink-0">
                        <div className="text-right">
                          <span className="text-sm font-extrabold text-slate-900">
                            {item.calories.toFixed(0)}
                          </span>
                          <span className="text-xs text-slate-400 ml-1">kcal</span>
                        </div>

                        <button
                          onClick={() => handleDeleteLog(item.id)}
                          disabled={isDeleting === item.id}
                          title="Remove item"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                        >
                          {isDeleting === item.id ? (
                            <Loader2 className="w-4 h-4 animate-spin text-rose-600" />
                          ) : (
                            <Trash2 className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-4 text-center text-xs text-slate-400 flex flex-col items-center justify-center">
                  <span>No foods logged for {cat.label.toLowerCase()} yet.</span>
                  <button
                    onClick={() => openAddFood(cat.type)}
                    className="mt-1 text-emerald-700 font-semibold hover:underline"
                  >
                    + Log food item
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Add Food Dialog */}
      <AddFoodModal
        isOpen={isAddFoodOpen}
        onClose={() => setIsAddFoodOpen(false)}
        onSuccess={fetchData}
        initialMealType={activeMealType}
      />
    </div>
  );
};
