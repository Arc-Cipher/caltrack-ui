import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import {
  X,
  Search,
  UtensilsCrossed,
  Globe,
  Loader2,
  Check,
  Plus,
  Calendar,
} from 'lucide-react';
import { foodLogApi, customMealsApi } from '../services/api';
import { formatLocalDate, formatReadableDate } from '../utils/date';
import type { MealType, FoodSearchResult, CustomMeal, CreateFoodLogPayload } from '../types';

interface AddFoodModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void | Promise<void>;
  initialMealType?: MealType;
  preSelectedCustomMeal?: CustomMeal;
  logDate?: string;
}

const MEAL_LABELS: Record<MealType, string> = {
  BREAKFAST: 'Breakfast',
  BRUNCH: 'Brunch',
  LUNCH: 'Lunch',
  SNACKS: 'Snacks',
  DINNER: 'Dinner',
};

export const AddFoodModal: React.FC<AddFoodModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  initialMealType = 'BREAKFAST',
  preSelectedCustomMeal,
  logDate,
}) => {
  const [tab, setTab] = useState<'search' | 'custom'>('search');
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState<FoodSearchResult[]>([]);
  const [customMeals, setCustomMeals] = useState<CustomMeal[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isLoadingCustom, setIsLoadingCustom] = useState(false);

  const [selectedCatalogItem, setSelectedCatalogItem] = useState<FoodSearchResult | null>(null);
  const [selectedCustomMeal, setSelectedCustomMeal] = useState<CustomMeal | null>(null);
  const [amount, setAmount] = useState<number>(100);
  const [mealType, setMealType] = useState<MealType>(initialMealType);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (initialMealType) {
      setMealType(initialMealType);
    }
  }, [initialMealType]);

  useEffect(() => {
    if (preSelectedCustomMeal && isOpen) {
      setTab('custom');
      setSelectedCustomMeal(preSelectedCustomMeal);
      setSelectedCatalogItem(null);
    }
  }, [preSelectedCustomMeal, isOpen]);

  useEffect(() => {
    if (isOpen && tab === 'custom') {
      loadCustomMeals();
    }
  }, [isOpen, tab]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSubmitting) handleClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, isSubmitting]);

  const loadCustomMeals = async () => {
    try {
      setIsLoadingCustom(true);
      const meals = await customMealsApi.getAll();
      setCustomMeals(meals);
    } catch (err) {
      console.error('Failed to load custom meals:', err);
      toast.error('Could not load custom meals.');
    } finally {
      setIsLoadingCustom(false);
    }
  };

  useEffect(() => {
    if (!query.trim() || query.length < 2) {
      setSearchResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        setIsSearching(true);
        const results = await foodLogApi.searchFoods(query.trim());
        setSearchResults(results);
      } catch (err) {
        console.error('Search failed:', err);
        toast.error('Food search failed. Please try again.');
      } finally {
        setIsSearching(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [query]);

  if (!isOpen) return null;

  const handleSelectCatalogItem = (item: FoodSearchResult) => {
    setSelectedCatalogItem(item);
    setSelectedCustomMeal(null);
  };

  const handleSelectCustomMeal = (meal: CustomMeal) => {
    setSelectedCustomMeal(meal);
    setSelectedCatalogItem(null);
  };

  const multiplier = (amount || 0) / 100.0;
  let preview = {
    name: '',
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
  };

  if (selectedCatalogItem) {
    preview = {
      name: selectedCatalogItem.name,
      calories: Math.round(selectedCatalogItem.calories * multiplier * 10) / 10,
      protein: Math.round(selectedCatalogItem.proteinGrams * multiplier * 10) / 10,
      carbs: Math.round(selectedCatalogItem.carbsGrams * multiplier * 10) / 10,
      fat: Math.round(selectedCatalogItem.fatGrams * multiplier * 10) / 10,
    };
  } else if (selectedCustomMeal) {
    preview = {
      name: selectedCustomMeal.name,
      calories: Math.round(selectedCustomMeal.calories * multiplier * 10) / 10,
      protein: Math.round(selectedCustomMeal.protein100Grams * multiplier * 10) / 10,
      carbs: Math.round(selectedCustomMeal.carbs100Grams * multiplier * 10) / 10,
      fat: Math.round(selectedCustomMeal.fat100Grams * multiplier * 10) / 10,
    };
  }

  const effectiveLogDate = logDate || formatLocalDate();
  const isToday = effectiveLogDate === formatLocalDate();
  const targetDateLabel = isToday
    ? 'Adding to Today'
    : `Adding to ${formatReadableDate(effectiveLogDate)}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCatalogItem && !selectedCustomMeal) {
      toast.error('Please select a food item or custom meal first.');
      return;
    }
    if (!amount || amount <= 0) {
      toast.error('Amount in grams must be greater than 0.');
      return;
    }

    try {
      setIsSubmitting(true);

      const payload: CreateFoodLogPayload = {
        amount,
        mealType,
        logDate: effectiveLogDate,
      };

      if (selectedCustomMeal) {
        payload.customMealId = selectedCustomMeal.id;
      } else if (selectedCatalogItem) {
        payload.fdcId = selectedCatalogItem.fdcId;
        payload.foodName = selectedCatalogItem.name;
      }

      await foodLogApi.createLog(payload);
      toast.success(`Logged ${preview.name} to ${MEAL_LABELS[mealType]}`);
      try {
        await onSuccess();
      } finally {
        handleClose();
      }
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } }; message?: string };
      toast.error(
        axiosErr.response?.data?.message || axiosErr.message || 'Failed to log food.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  function handleClose() {
    setSelectedCatalogItem(null);
    setSelectedCustomMeal(null);
    setQuery('');
    setSearchResults([]);
    setAmount(100);
    onClose();
  }

  const mealTypes: MealType[] = ['BREAKFAST', 'BRUNCH', 'LUNCH', 'SNACKS', 'DINNER'];
  const gramPresets = [50, 100, 150, 200, 250];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/50"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-food-modal-title"
      onClick={() => {
        if (!isSubmitting) handleClose();
      }}
    >
      <div
        className="relative w-full max-w-2xl bg-white border border-slate-200 rounded-t-xl sm:rounded-xl overflow-hidden flex flex-col max-h-[92vh] sm:max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 bg-white">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 id="add-food-modal-title" className="text-base font-bold text-slate-900">
                Log food
              </h2>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-green-800 bg-green-50 border border-green-200 px-2.5 py-0.5 rounded-full">
                <Calendar className="w-3.5 h-3.5 text-green-700" aria-hidden="true" />
                <span>{targetDateLabel}</span>
              </span>
            </div>
            <p className="text-xs text-slate-600 mt-0.5">Search foods or choose a custom meal</p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close modal"
            className="min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-[36px] flex items-center justify-center text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selector */}
        <div className="flex border-b border-slate-200 px-5 bg-slate-50 gap-2" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'search'}
            onClick={() => {
              setTab('search');
              setSelectedCustomMeal(null);
            }}
            className={`min-h-[44px] flex items-center gap-2 px-3 text-sm font-semibold border-b-2 transition-colors ${
              tab === 'search'
                ? 'border-green-700 text-green-800'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Globe className="w-4 h-4" />
            <span>Food catalog</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'custom'}
            onClick={() => {
              setTab('custom');
              setSelectedCatalogItem(null);
            }}
            className={`min-h-[44px] flex items-center gap-2 px-3 text-sm font-semibold border-b-2 transition-colors ${
              tab === 'custom'
                ? 'border-green-700 text-green-800'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <UtensilsCrossed className="w-4 h-4" />
            <span>Custom meals</span>
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-5 flex-1">
          {tab === 'search' && (
            <div className="space-y-3">
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search foods (e.g. Oatmeal, Chicken breast, Apple)"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="ct-input w-full pl-10 pr-10 py-2.5 placeholder:text-slate-500"
                />
                {isSearching && (
                  <Loader2 className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-green-700 animate-spin" />
                )}
              </div>

              <div className="max-h-52 overflow-y-auto space-y-1.5 pr-1">
                {searchResults.length > 0 ? (
                  searchResults.map((item) => {
                    const isSelected = selectedCatalogItem?.fdcId === item.fdcId;
                    return (
                      <button
                        type="button"
                        key={item.fdcId}
                        onClick={() => handleSelectCatalogItem(item)}
                        className={`w-full min-h-[44px] text-left p-3 rounded-lg border transition-colors flex items-center justify-between ${
                          isSelected
                            ? 'bg-green-50 border-green-600'
                            : 'bg-white border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <div className="min-w-0 pr-3">
                          <p className="text-sm font-semibold text-slate-900 truncate">{item.name}</p>
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-slate-600 mt-1">
                            <span className="font-semibold text-green-800">
                              {item.calories} kcal / 100g
                            </span>
                            <span>P: {item.proteinGrams}g</span>
                            <span>C: {item.carbsGrams}g</span>
                            <span>F: {item.fatGrams}g</span>
                          </div>
                        </div>
                        {isSelected && (
                          <div className="w-5 h-5 rounded-full bg-green-700 text-white flex items-center justify-center shrink-0">
                            <Check className="w-3.5 h-3.5" />
                          </div>
                        )}
                      </button>
                    );
                  })
                ) : query.length >= 2 && !isSearching ? (
                  <p className="text-center py-6 text-sm text-slate-600">
                    No results found. Try a different search term.
                  </p>
                ) : (
                  <p className="text-center py-6 text-sm text-slate-600">
                    Type at least 2 characters to search foods.
                  </p>
                )}
              </div>
            </div>
          )}

          {tab === 'custom' && (
            <div className="space-y-3">
              {isLoadingCustom ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-6 h-6 text-green-700 animate-spin" />
                </div>
              ) : customMeals.length > 0 ? (
                <div className="max-h-52 overflow-y-auto space-y-1.5 pr-1">
                  {customMeals.map((meal) => {
                    const isSelected = selectedCustomMeal?.id === meal.id;
                    return (
                      <button
                        type="button"
                        key={meal.id}
                        onClick={() => handleSelectCustomMeal(meal)}
                        className={`w-full min-h-[44px] text-left p-3 rounded-lg border transition-colors flex items-center justify-between ${
                          isSelected
                            ? 'bg-green-50 border-green-600'
                            : 'bg-white border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <div className="min-w-0 pr-3">
                          <p className="text-sm font-semibold text-slate-900 truncate">{meal.name}</p>
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-slate-600 mt-1">
                            <span className="font-semibold text-green-800">
                              {meal.calories} kcal / 100g
                            </span>
                            <span>P: {meal.protein100Grams}g</span>
                            <span>C: {meal.carbs100Grams}g</span>
                            <span>F: {meal.fat100Grams}g</span>
                          </div>
                        </div>
                        {isSelected && (
                          <div className="w-5 h-5 rounded-full bg-green-700 text-white flex items-center justify-center shrink-0">
                            <Check className="w-3.5 h-3.5" />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-8 text-sm text-slate-600">
                  <p>You don&apos;t have any custom meals yet.</p>
                </div>
              )}
            </div>
          )}

          {/* Portion & Meal Type */}
          {(selectedCatalogItem || selectedCustomMeal) && (
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <span className="text-xs font-semibold text-green-800 block">Selected item</span>
                  <h3 className="text-sm font-bold text-slate-900 truncate">{preview.name}</h3>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-base font-bold text-slate-900 tabular-nums">
                    {preview.calories}
                  </span>
                  <span className="text-xs text-slate-600 ml-1">kcal</span>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs text-slate-700 font-medium mb-1.5">
                  <label htmlFor="portion-grams">Portion size</label>
                  <span className="font-semibold text-slate-900">{amount} g</span>
                </div>
                <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
                  <input
                    id="portion-grams"
                    type="number"
                    min="1"
                    max="5000"
                    step="1"
                    value={amount}
                    onChange={(e) => setAmount(Number(e.target.value))}
                    className="ct-input w-24 px-3 py-2 font-semibold text-slate-900"
                  />
                  <div className="grid grid-cols-5 gap-1.5 flex-1 w-full">
                    {gramPresets.map((g) => (
                      <button
                        type="button"
                        key={g}
                        onClick={() => setAmount(g)}
                        className={`min-h-[44px] sm:min-h-[38px] text-xs font-semibold rounded-lg border transition-colors ${
                          amount === g
                            ? 'bg-green-700 text-white border-green-700'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {g}g
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-200 text-center">
                <div className="p-2 rounded-lg bg-white border border-slate-200">
                  <span className="text-xs font-medium text-slate-600">Protein</span>
                  <p className="text-sm font-bold text-slate-900 mt-0.5 tabular-nums">{preview.protein}g</p>
                </div>
                <div className="p-2 rounded-lg bg-white border border-slate-200">
                  <span className="text-xs font-medium text-slate-600">Carbs</span>
                  <p className="text-sm font-bold text-slate-900 mt-0.5 tabular-nums">{preview.carbs}g</p>
                </div>
                <div className="p-2 rounded-lg bg-white border border-slate-200">
                  <span className="text-xs font-medium text-slate-600">Fat</span>
                  <p className="text-sm font-bold text-slate-900 mt-0.5 tabular-nums">{preview.fat}g</p>
                </div>
              </div>

              <div>
                <span className="block text-xs text-slate-700 font-semibold mb-1.5">
                  Meal
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                  {mealTypes.map((type) => (
                    <button
                      type="button"
                      key={type}
                      onClick={() => setMealType(type)}
                      className={`min-h-[44px] sm:min-h-[38px] px-2 text-xs font-semibold rounded-lg border transition-colors ${
                        mealType === type
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {MEAL_LABELS[type]}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 px-5 py-3.5 border-t border-slate-200 bg-slate-50">
          <button
            type="button"
            onClick={handleClose}
            className="min-h-[44px] sm:min-h-[38px] px-4 py-2 text-sm font-semibold text-slate-700 hover:text-slate-900 rounded-lg hover:bg-slate-200/60 transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={(!selectedCatalogItem && !selectedCustomMeal) || isSubmitting}
            onClick={handleSubmit}
            className="min-h-[44px] sm:min-h-[38px] inline-flex items-center gap-1.5 px-5 py-2 text-sm font-semibold text-white bg-green-700 hover:bg-green-800 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" />
                <span>Add to {MEAL_LABELS[mealType]}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
