import React, { useState, useEffect } from 'react';
import { 
  UtensilsCrossed, 
  Plus, 
  Search, 
  Trash2, 
  Edit3, 
  PlusCircle, 
  Loader2,
  BookOpen
} from 'lucide-react';
import { customMealsApi } from '../services/api';
import { CreateCustomMealModal } from '../components/CreateCustomMealModal';
import { AddFoodModal } from '../components/AddFoodModal';
import type { CustomMeal } from '../types';

export const CustomMealsPage: React.FC = () => {
  const [meals, setMeals] = useState<CustomMeal[]>([]);
  const [searchFilter, setSearchFilter] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [mealToEdit, setMealToEdit] = useState<CustomMeal | null>(null);

  // Quick log modal state — tracks which specific meal to pre-select
  const [isAddFoodOpen, setIsAddFoodOpen] = useState(false);
  const [mealToLog, setMealToLog] = useState<CustomMeal | null>(null);

  const openQuickLog = (meal: CustomMeal) => {
    setMealToLog(meal);
    setIsAddFoodOpen(true);
  };

  const fetchMeals = async () => {
    try {
      setIsLoading(true);
      const data = await customMealsApi.getAll();
      setMeals(data);
    } catch (err) {
      console.error('Failed to load custom meals:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMeals();
  }, []);

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`Are you sure you want to delete "${name}"?`)) return;

    try {
      await customMealsApi.delete(id);
      await fetchMeals();
    } catch (err) {
      console.error('Failed to delete meal:', err);
      alert('Could not delete meal. Please try again.');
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

  const filteredMeals = meals.filter((m) =>
    m.name.toLowerCase().includes(searchFilter.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 sm:space-y-8 animate-in fade-in duration-200">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200/80">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200/60 inline-flex items-center gap-1 mb-1">
            <UtensilsCrossed className="w-3 h-3 text-emerald-600" />
            Recipe Management
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Custom Meals Library
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Store and manage your homemade recipes and custom nutrition profiles
          </p>
        </div>

        <button
          onClick={handleCreateNew}
          className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-bold text-xs sm:text-sm shadow-xs transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>New Recipe</span>
        </button>
      </div>

      {/* Filter and stats count */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search custom recipes..."
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-xs"
          />
        </div>

        <span className="text-xs text-slate-500 self-end sm:self-auto font-medium">
          {filteredMeals.length} recipe{filteredMeals.length === 1 ? '' : 's'} recorded
        </span>
      </div>

      {/* Meals Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 text-emerald-600 animate-spin" />
        </div>
      ) : filteredMeals.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredMeals.map((meal) => (
            <div
              key={meal.id}
              className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex flex-col justify-between hover:border-slate-300 transition-all group"
            >
              <div>
                <div className="flex items-start justify-between">
                  <h3 className="text-base font-bold text-slate-900 group-hover:text-emerald-700 transition-colors">
                    {meal.name}
                  </h3>
                  <div className="flex items-center space-x-1">
                    <button
                      onClick={() => handleEdit(meal)}
                      title="Edit recipe"
                      className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(meal.id, meal.name)}
                      title="Delete recipe"
                      className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-2 flex items-baseline space-x-1">
                  <span className="text-2xl font-black text-slate-900">{meal.calories}</span>
                  <span className="text-xs font-semibold text-slate-500">kcal <span className="font-normal text-slate-400">/ 100g</span></span>
                </div>

                {/* Macro Badges per 100g */}
                <div className="grid grid-cols-3 gap-2 mt-4 text-center">
                  <div className="p-2 rounded-xl bg-blue-50/70 border border-blue-100">
                    <span className="text-[10px] font-bold text-blue-800 uppercase tracking-wider">Protein</span>
                    <p className="text-xs font-extrabold text-slate-800 mt-0.5">{meal.protein100Grams}g</p>
                  </div>
                  <div className="p-2 rounded-xl bg-amber-50/70 border border-amber-100">
                    <span className="text-[10px] font-bold text-amber-800 uppercase tracking-wider">Carbs</span>
                    <p className="text-xs font-extrabold text-slate-800 mt-0.5">{meal.carbs100Grams}g</p>
                  </div>
                  <div className="p-2 rounded-xl bg-rose-50/70 border border-rose-100">
                    <span className="text-[10px] font-bold text-rose-800 uppercase tracking-wider">Fat</span>
                    <p className="text-xs font-extrabold text-slate-800 mt-0.5">{meal.fat100Grams}g</p>
                  </div>
                </div>
              </div>

              {/* Quick Log button */}
              <div className="mt-5 pt-3.5 border-t border-slate-100">
                <button
                  onClick={() => openQuickLog(meal)}
                  className="w-full flex items-center justify-center space-x-1.5 py-2 px-3 rounded-xl bg-slate-50 hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 border border-slate-200 hover:border-emerald-200 text-xs font-bold transition-all"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span>Log this recipe to today</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-8 shadow-xs">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center mb-3">
            <UtensilsCrossed className="w-7 h-7" />
          </div>
          <h3 className="text-base font-bold text-slate-900">No custom recipes yet</h3>
          <p className="text-xs sm:text-sm text-slate-500 max-w-sm mx-auto mt-1">
            Create your custom home-cooked meals or protein shakes with their nutrition profile per 100g.
          </p>
          <button
            onClick={handleCreateNew}
            className="mt-5 inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition-all"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Create First Recipe</span>
          </button>
        </div>
      )}

      {/* Create / Edit Modal */}
      <CreateCustomMealModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={fetchMeals}
        mealToEdit={mealToEdit}
      />

      {/* Quick Add Food Modal — opens with the selected custom meal pre-selected */}
      <AddFoodModal
        isOpen={isAddFoodOpen}
        onClose={() => { setIsAddFoodOpen(false); setMealToLog(null); }}
        onSuccess={() => { setIsAddFoodOpen(false); setMealToLog(null); }}
        preSelectedCustomMeal={mealToLog ?? undefined}
      />
    </div>
  );
};
