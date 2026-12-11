import React, { useState, useEffect, useCallback } from 'react';
import { toast } from 'sonner';
import {
  UtensilsCrossed,
  Plus,
  Search,
  Trash2,
  Edit3,
  PlusCircle,
} from 'lucide-react';
import { customMealsApi } from '../services/api';
import { CreateCustomMealModal } from '../components/CreateCustomMealModal';
import { AddFoodModal } from '../components/AddFoodModal';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { ErrorState, SkeletonBlock } from '../components/PageState';
import type { CustomMeal } from '../types';

export const CustomMealsPage: React.FC = () => {
  const [meals, setMeals] = useState<CustomMeal[]>([]);
  const [searchFilter, setSearchFilter] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [mealToEdit, setMealToEdit] = useState<CustomMeal | null>(null);

  const [isAddFoodOpen, setIsAddFoodOpen] = useState(false);
  const [mealToLog, setMealToLog] = useState<CustomMeal | null>(null);

  const [mealToDelete, setMealToDelete] = useState<CustomMeal | null>(null);

  useEffect(() => {
    document.title = 'Custom Meals — CalTrack';
  }, []);

  const fetchMeals = useCallback(async () => {
    try {
      setIsLoading(true);
      setHasError(false);
      const data = await customMealsApi.getAll();
      setMeals(data);
    } catch (err) {
      console.error('Failed to load custom meals:', err);
      setHasError(true);
      toast.error('Failed to load custom meals.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMeals();
  }, [fetchMeals]);

  const handleConfirmDelete = async () => {
    if (!mealToDelete) return;
    try {
      await customMealsApi.delete(mealToDelete.id);
      toast.success(`Deleted "${mealToDelete.name}"`);
      await fetchMeals();
    } catch (err) {
      console.error('Failed to delete meal:', err);
      toast.error('Could not delete custom meal.');
      throw err;
    }
  };

  const handleEdit = (meal: CustomMeal) => {
    setMealToEdit(meal);
    setIsModalOpen(true);
  };

  const handleCreateNew = () => {
    setMealToEdit(null);
    setIsModalOpen(true);
  };

  const openQuickLog = (meal: CustomMeal) => {
    setMealToLog(meal);
    setIsAddFoodOpen(true);
  };

  const filteredMeals = meals.filter((m) =>
    m.name.toLowerCase().includes(searchFilter.toLowerCase())
  );

  return (
    <div className="ct-container py-6 sm:py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Custom meals
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Save your own recipes and nutrition values per 100g.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCreateNew}
          className="ct-btn ct-btn-compact inline-flex items-center gap-1.5 px-4 py-2 bg-green-700 hover:bg-green-800 text-white font-semibold text-sm transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>New meal</span>
        </button>
      </div>

      {/* Filter */}
      {!hasError && meals.length > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
            <input
              type="text"
              placeholder="Filter custom meals..."
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              className="ct-input w-full pl-10 pr-4 py-2 placeholder:text-slate-500"
            />
          </div>
          <span className="text-xs font-medium text-slate-600">
            {filteredMeals.length} {filteredMeals.length === 1 ? 'meal' : 'meals'}
          </span>
        </div>
      )}

      {/* States */}
      {isLoading && meals.length === 0 && !hasError ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <SkeletonBlock className="h-52" />
          <SkeletonBlock className="h-52" />
          <SkeletonBlock className="h-52" />
        </div>
      ) : hasError && meals.length === 0 ? (
        <ErrorState
          message="Could not load your custom meals."
          onRetry={fetchMeals}
        />
      ) : meals.length === 0 ? (
        <div className="ct-card p-8 sm:p-12 text-center space-y-3">
          <div className="w-12 h-12 mx-auto rounded-xl bg-green-50 border border-green-200 text-green-700 flex items-center justify-center">
            <UtensilsCrossed className="w-6 h-6" />
          </div>
          <div className="space-y-1 max-w-sm mx-auto">
            <h2 className="text-base font-bold text-slate-900">No custom meals yet</h2>
            <p className="text-sm text-slate-600">
              Create your own meals or recipes with nutrition per 100g to log them quickly.
            </p>
          </div>
          <div className="pt-2">
            <button
              type="button"
              onClick={handleCreateNew}
              className="ct-btn ct-btn-compact inline-flex items-center gap-1.5 px-5 py-2.5 bg-green-700 hover:bg-green-800 text-white font-semibold text-sm transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Create meal</span>
            </button>
          </div>
        </div>
      ) : filteredMeals.length === 0 ? (
        <div className="ct-card p-8 text-center space-y-3">
          <p className="text-sm text-slate-600">No custom meals match &ldquo;{searchFilter}&rdquo;.</p>
          <button
            type="button"
            onClick={() => setSearchFilter('')}
            className="min-h-[44px] sm:min-h-[38px] px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
          >
            Clear search
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredMeals.map((meal) => (
            <div key={meal.id} className="ct-card p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-base font-bold text-slate-900">{meal.name}</h2>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleEdit(meal)}
                      aria-label={`Edit ${meal.name}`}
                      className="min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-[36px] flex items-center justify-center text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setMealToDelete(meal)}
                      aria-label={`Delete ${meal.name}`}
                      className="min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-[36px] flex items-center justify-center text-slate-500 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-2 flex items-baseline gap-1">
                  <span className="text-2xl font-bold text-slate-900 tabular-nums">
                    {meal.calories}
                  </span>
                  <span className="text-xs font-medium text-slate-600">kcal / 100g</span>
                </div>

                <div className="grid grid-cols-3 gap-2 mt-4 text-center">
                  <div className="p-2 rounded-lg bg-slate-50 border border-slate-200">
                    <span className="text-xs font-medium text-slate-600 flex items-center justify-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-sky-600" aria-hidden="true" />
                      Protein
                    </span>
                    <p className="text-sm font-bold text-slate-900 mt-0.5 tabular-nums">
                      {meal.protein100Grams}g
                    </p>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-50 border border-slate-200">
                    <span className="text-xs font-medium text-slate-600 flex items-center justify-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500" aria-hidden="true" />
                      Carbs
                    </span>
                    <p className="text-sm font-bold text-slate-900 mt-0.5 tabular-nums">
                      {meal.carbs100Grams}g
                    </p>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-50 border border-slate-200">
                    <span className="text-xs font-medium text-slate-600 flex items-center justify-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-violet-600" aria-hidden="true" />
                      Fat
                    </span>
                    <p className="text-sm font-bold text-slate-900 mt-0.5 tabular-nums">
                      {meal.fat100Grams}g
                    </p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => openQuickLog(meal)}
                className="min-h-[44px] sm:min-h-[38px] w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-slate-50 hover:bg-green-50 text-slate-800 hover:text-green-800 border border-slate-200 hover:border-green-200 text-xs font-semibold transition-colors"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Log today</span>
              </button>
            </div>
          ))}
        </div>
      )}

      <CreateCustomMealModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={fetchMeals}
        mealToEdit={mealToEdit}
      />

      <AddFoodModal
        isOpen={isAddFoodOpen}
        onClose={() => {
          setIsAddFoodOpen(false);
          setMealToLog(null);
        }}
        onSuccess={() => {
          setIsAddFoodOpen(false);
          setMealToLog(null);
        }}
        preSelectedCustomMeal={mealToLog ?? undefined}
      />

      <ConfirmDialog
        isOpen={mealToDelete !== null}
        onClose={() => setMealToDelete(null)}
        onConfirm={handleConfirmDelete}
        title="Delete custom meal?"
        description={
          mealToDelete
            ? `Permanently delete "${mealToDelete.name}" from your saved custom meals?`
            : ''
        }
        confirmLabel="Delete"
        variant="danger"
      />
    </div>
  );
};
