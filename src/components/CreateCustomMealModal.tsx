import React, { useState, useEffect } from 'react';
import { X, Plus, UtensilsCrossed, Loader2, AlertCircle } from 'lucide-react';
import { customMealsApi } from '../services/api';
import type { CustomMeal, CreateCustomMealPayload } from '../types';

interface CreateCustomMealModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void | Promise<void>;
  mealToEdit?: CustomMeal | null;
}

export const CreateCustomMealModal: React.FC<CreateCustomMealModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  mealToEdit,
}) => {
  const [name, setName] = useState('');
  const [calories, setCalories] = useState<number | ''>('');
  const [protein, setProtein] = useState<number | ''>('');
  const [carbs, setCarbs] = useState<number | ''>('');
  const [fat, setFat] = useState<number | ''>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (mealToEdit) {
      setName(mealToEdit.name);
      setCalories(mealToEdit.calories);
      setProtein(mealToEdit.protein100Grams);
      setCarbs(mealToEdit.carbs100Grams);
      setFat(mealToEdit.fat100Grams);
    } else {
      resetForm();
    }
  }, [mealToEdit, isOpen]);

  const resetForm = () => {
    setName('');
    setCalories('');
    setProtein('');
    setCarbs('');
    setFat('');
    setErrorMessage(null);
  };

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMessage('Please enter a meal or recipe name.');
      return;
    }
    if (calories === '' || protein === '' || carbs === '' || fat === '') {
      setErrorMessage('Please provide values for calories, protein, carbs, and fat per 100g.');
      return;
    }

    try {
      setIsSubmitting(true);
      setErrorMessage(null);

      const payload: CreateCustomMealPayload = {
        name: name.trim(),
        calories: Number(calories),
        protein100Grams: Number(protein),
        carbs100Grams: Number(carbs),
        fat100Grams: Number(fat),
      };

      if (mealToEdit) {
        await customMealsApi.update(mealToEdit.id, payload);
      } else {
        await customMealsApi.create(payload);
      }

      try {
        await onSuccess();
      } finally {
        resetForm();
        onClose();
      }
    } catch (err: any) {
      setErrorMessage(
        err.response?.data?.message || err.message || 'Failed to save custom recipe.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="relative w-full max-w-lg bg-white border border-slate-200 rounded-t-2xl sm:rounded-2xl shadow-xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 bg-white">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
              <UtensilsCrossed className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                {mealToEdit ? 'Edit Custom Recipe' : 'New Custom Recipe'}
              </h2>
              <p className="text-xs text-slate-500">Define nutrition profile per 100 grams</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {errorMessage && (
            <div className="flex items-center space-x-2 p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
              Recipe / Food Name
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Greek Yogurt with Chia & Berries"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
            />
          </div>

          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/80 space-y-3">
            <p className="text-xs font-semibold text-slate-600">
              Macronutrient Profile <span className="font-normal text-slate-500">(Per 100 grams)</span>
            </p>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-600 font-medium mb-1">
                  Energy (Calories)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    required
                    placeholder="e.g. 140"
                    value={calories}
                    onChange={(e) => setCalories(e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  <span className="absolute right-3 top-2 text-[10px] text-slate-400 font-medium">kcal</span>
                </div>
              </div>

              <div>
                <label className="block text-xs text-blue-700 font-medium mb-1">
                  Protein
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    required
                    placeholder="e.g. 15.0"
                    value={protein}
                    onChange={(e) => setProtein(e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <span className="absolute right-3 top-2 text-[10px] text-slate-400 font-medium">g</span>
                </div>
              </div>

              <div>
                <label className="block text-xs text-amber-700 font-medium mb-1">
                  Carbohydrates
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    required
                    placeholder="e.g. 12.0"
                    value={carbs}
                    onChange={(e) => setCarbs(e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                  <span className="absolute right-3 top-2 text-[10px] text-slate-400 font-medium">g</span>
                </div>
              </div>

              <div>
                <label className="block text-xs text-rose-700 font-medium mb-1">
                  Fat
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    required
                    placeholder="e.g. 3.5"
                    value={fat}
                    onChange={(e) => setFat(e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                  <span className="absolute right-3 top-2 text-[10px] text-slate-400 font-medium">g</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end space-x-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center space-x-1.5 px-5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 rounded-lg shadow-xs transition-all"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>{mealToEdit ? 'Save Changes' : 'Create Recipe'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
