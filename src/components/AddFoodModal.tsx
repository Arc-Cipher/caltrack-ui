import React, { useState, useEffect } from 'react';
import { 
  X, 
  Search, 
  UtensilsCrossed, 
  Globe, 
  Loader2, 
  Check, 
  Plus, 
  AlertCircle 
} from 'lucide-react';
import { foodLogApi, customMealsApi } from '../services/api';
import type { MealType, FoodSearchResult, CustomMeal, CreateFoodLogPayload } from '../types';

interface AddFoodModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void | Promise<void>;
  initialMealType?: MealType;
  /** When set, opens the modal on the custom tab with this meal already selected */
  preSelectedCustomMeal?: CustomMeal;
}

export const AddFoodModal: React.FC<AddFoodModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  initialMealType = 'BREAKFAST',
  preSelectedCustomMeal,
}) => {
  const [tab, setTab] = useState<'search' | 'custom'>('search');
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState<FoodSearchResult[]>([]);
  const [customMeals, setCustomMeals] = useState<CustomMeal[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isLoadingCustom, setIsLoadingCustom] = useState(false);

  // Selected item state
  const [selectedCatalogItem, setSelectedCatalogItem] = useState<FoodSearchResult | null>(null);
  const [selectedCustomMeal, setSelectedCustomMeal] = useState<CustomMeal | null>(null);
  const [amount, setAmount] = useState<number>(100);
  const [mealType, setMealType] = useState<MealType>(initialMealType);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (initialMealType) {
      setMealType(initialMealType);
    }
  }, [initialMealType]);

  // If a custom meal is passed in (from CustomMealsPage quick-log), switch to that tab and pre-select it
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

  const loadCustomMeals = async () => {
    try {
      setIsLoadingCustom(true);
      const meals = await customMealsApi.getAll();
      setCustomMeals(meals);
    } catch (err) {
      console.error('Failed to load custom meals:', err);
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
        setErrorMessage(null);
        const results = await foodLogApi.searchFoods(query.trim());
        setSearchResults(results);
      } catch (err) {
        console.error('Search failed:', err);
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
    setErrorMessage(null);
  };

  const handleSelectCustomMeal = (meal: CustomMeal) => {
    setSelectedCustomMeal(meal);
    setSelectedCatalogItem(null);
    setErrorMessage(null);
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCatalogItem && !selectedCustomMeal) {
      setErrorMessage('Please select a food item or custom meal first.');
      return;
    }
    if (amount <= 0) {
      setErrorMessage('Amount in grams must be greater than 0.');
      return;
    }

    try {
      setIsSubmitting(true);
      setErrorMessage(null);

      const payload: CreateFoodLogPayload = {
        amount,
        mealType,
      };

      if (selectedCustomMeal) {
        payload.customMealId = selectedCustomMeal.id;
      } else if (selectedCatalogItem) {
        payload.fdcId = selectedCatalogItem.fdcId;
        payload.foodName = selectedCatalogItem.name;
      }

      await foodLogApi.createLog(payload);
      try {
        await onSuccess();
      } finally {
        handleClose();
      }
    } catch (err: any) {
      setErrorMessage(
        err.response?.data?.message || err.message || 'Failed to log food. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setSelectedCatalogItem(null);
    setSelectedCustomMeal(null);
    setQuery('');
    setSearchResults([]);
    setErrorMessage(null);
    setAmount(100);
    onClose();
  };

  const mealTypes: MealType[] = ['BREAKFAST', 'BRUNCH', 'LUNCH', 'SNACKS', 'DINNER'];
  const gramPresets = [50, 100, 150, 200, 250];

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="relative w-full max-w-2xl bg-white border border-slate-200 rounded-t-2xl sm:rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[92vh] sm:max-h-[85vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 bg-white">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
              <Plus className="w-4 h-4 stroke-[2.5]" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Log Nutrition Item</h2>
              <p className="text-xs text-slate-500">Record food to your clinical diary</p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selector */}
        <div className="flex border-b border-slate-100 px-5 pt-2 bg-slate-50/60">
          <button
            type="button"
            onClick={() => {
              setTab('search');
              setSelectedCustomMeal(null);
            }}
            className={`flex items-center space-x-2 pb-2.5 px-3 text-xs font-semibold border-b-2 transition-colors ${
              tab === 'search'
                ? 'border-emerald-600 text-emerald-800 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>Search Food Catalog (USDA)</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('custom');
              setSelectedCatalogItem(null);
            }}
            className={`flex items-center space-x-2 pb-2.5 px-3 text-xs font-semibold border-b-2 transition-colors ml-2 ${
              tab === 'custom'
                ? 'border-emerald-600 text-emerald-800 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <UtensilsCrossed className="w-3.5 h-3.5" />
            <span>My Custom Recipes</span>
          </button>
        </div>

        {/* Modal Scroll Area */}
        <div className="p-5 overflow-y-auto space-y-5 flex-1">
          {errorMessage && (
            <div className="flex items-center space-x-2 p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Search Tab */}
          {tab === 'search' && (
            <div className="space-y-3">
              <div className="relative">
                <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search foods (e.g. Oatmeal, Chicken breast, Brown rice, Apple)..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                />
                {isSearching && (
                  <Loader2 className="absolute right-3.5 top-3 w-4 h-4 text-emerald-600 animate-spin" />
                )}
              </div>

              {/* Search Results List */}
              <div className="max-h-52 overflow-y-auto space-y-1.5 pr-1">
                {searchResults.length > 0 ? (
                  searchResults.map((item) => {
                    const isSelected = selectedCatalogItem?.fdcId === item.fdcId;
                    return (
                      <button
                        type="button"
                        key={item.fdcId}
                        onClick={() => handleSelectCatalogItem(item)}
                        className={`w-full text-left p-3 rounded-xl border transition-all flex items-center justify-between ${
                          isSelected
                            ? 'bg-emerald-50 border-emerald-400 shadow-xs'
                            : 'bg-white border-slate-200/80 hover:bg-slate-50'
                        }`}
                      >
                        <div className="min-w-0 pr-3">
                          <p className="text-sm font-semibold text-slate-900 truncate">{item.name}</p>
                          <div className="flex items-center space-x-3 text-xs text-slate-500 mt-1">
                            <span className="font-semibold text-emerald-800">{item.calories} kcal <span className="font-normal text-slate-400">/ 100g</span></span>
                            <span>P: {item.proteinGrams}g</span>
                            <span>C: {item.carbsGrams}g</span>
                            <span>F: {item.fatGrams}g</span>
                          </div>
                        </div>
                        {isSelected && (
                          <div className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                            <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                          </div>
                        )}
                      </button>
                    );
                  })
                ) : query.length >= 2 && !isSearching ? (
                  <p className="text-center py-6 text-xs text-slate-400">
                    No results found in USDA food catalog.
                  </p>
                ) : (
                  <p className="text-center py-6 text-xs text-slate-400">
                    Type at least 2 characters to search foods from the USDA catalog.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Custom Meals Tab */}
          {tab === 'custom' && (
            <div className="space-y-3">
              {isLoadingCustom ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-6 h-6 text-emerald-600 animate-spin" />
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
                        className={`w-full text-left p-3 rounded-xl border transition-all flex items-center justify-between ${
                          isSelected
                            ? 'bg-emerald-50 border-emerald-400 shadow-xs'
                            : 'bg-white border-slate-200/80 hover:bg-slate-50'
                        }`}
                      >
                        <div className="min-w-0 pr-3">
                          <p className="text-sm font-semibold text-slate-900 truncate">{meal.name}</p>
                          <div className="flex items-center space-x-3 text-xs text-slate-500 mt-1">
                            <span className="font-semibold text-emerald-800">{meal.calories} kcal <span className="font-normal text-slate-400">/ 100g</span></span>
                            <span>P: {meal.protein100Grams}g</span>
                            <span>C: {meal.carbs100Grams}g</span>
                            <span>F: {meal.fat100Grams}g</span>
                          </div>
                        </div>
                        {isSelected && (
                          <div className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                            <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-8 text-xs text-slate-400">
                  <p>You haven't saved any custom recipes yet.</p>
                  <p className="mt-1">Add recipes from the Custom Meals tab.</p>
                </div>
              )}
            </div>
          )}

          {/* Portion Configuration & Scaled Macros */}
          {(selectedCatalogItem || selectedCustomMeal) && (
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold text-emerald-800 tracking-wider">
                    Selected Item
                  </span>
                  <h4 className="text-sm font-bold text-slate-900 mt-0.5 truncate max-w-xs sm:max-w-sm">
                    {preview.name}
                  </h4>
                </div>
                <div className="text-right">
                  <span className="text-base font-extrabold text-slate-900">{preview.calories}</span>
                  <span className="text-xs text-slate-500 ml-1">kcal</span>
                </div>
              </div>

              {/* Portion size */}
              <div>
                <div className="flex items-center justify-between text-xs text-slate-600 font-medium mb-1.5">
                  <span>Portion Size</span>
                  <span className="font-semibold text-slate-900">{amount} grams</span>
                </div>
                <div className="flex items-center space-x-2">
                  <input
                    type="number"
                    min="1"
                    max="5000"
                    step="1"
                    value={amount}
                    onChange={(e) => setAmount(Number(e.target.value))}
                    className="w-24 px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-slate-900 font-semibold text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  <div className="flex space-x-1 flex-1">
                    {gramPresets.map((g) => (
                      <button
                        type="button"
                        key={g}
                        onClick={() => setAmount(g)}
                        className={`flex-1 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
                          amount === g
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {g}g
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Scaled Macro preview badges */}
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-200 text-center">
                <div className="p-2 rounded-lg bg-blue-50 border border-blue-100">
                  <span className="text-[10px] uppercase font-bold text-blue-800">Protein</span>
                  <p className="text-xs font-extrabold text-slate-900 mt-0.5">{preview.protein}g</p>
                </div>
                <div className="p-2 rounded-lg bg-amber-50 border border-amber-100">
                  <span className="text-[10px] uppercase font-bold text-amber-800">Carbs</span>
                  <p className="text-xs font-extrabold text-slate-900 mt-0.5">{preview.carbs}g</p>
                </div>
                <div className="p-2 rounded-lg bg-rose-50 border border-rose-100">
                  <span className="text-[10px] uppercase font-bold text-rose-800">Fat</span>
                  <p className="text-xs font-extrabold text-slate-900 mt-0.5">{preview.fat}g</p>
                </div>
              </div>

              {/* Meal Type radio buttons */}
              <div>
                <label className="block text-xs text-slate-600 font-medium mb-1.5">
                  Meal Category
                </label>
                <div className="grid grid-cols-5 gap-1.5">
                  {mealTypes.map((type) => (
                    <button
                      type="button"
                      key={type}
                      onClick={() => setMealType(type)}
                      className={`py-1.5 text-[10px] font-bold rounded-lg uppercase tracking-wider border transition-all ${
                        mealType === type
                          ? 'bg-slate-800 text-white border-slate-800 shadow-xs'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end space-x-3 px-5 py-3 border-t border-slate-100 bg-slate-50">
          <button
            type="button"
            onClick={handleClose}
            className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-200/60 transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={(!selectedCatalogItem && !selectedCustomMeal) || isSubmitting}
            onClick={handleSubmit}
            className="flex items-center space-x-1.5 px-5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg shadow-xs transition-all"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Logging...</span>
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>Save to {mealType}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
