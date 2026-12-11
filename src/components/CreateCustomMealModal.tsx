import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { X, Plus, Loader2, AlertTriangle } from 'lucide-react';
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
  const [caloriesManuallyEdited, setCaloriesManuallyEdited] = useState(false);
  const [protein, setProtein] = useState<number | ''>('');
  const [carbs, setCarbs] = useState<number | ''>('');
  const [fat, setFat] = useState<number | ''>('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const resetForm = () => {
    setName('');
    setCalories('');
    setCaloriesManuallyEdited(false);
    setProtein('');
    setCarbs('');
    setFat('');
  };

  useEffect(() => {
    if (mealToEdit) {
      setName(mealToEdit.name);
      setCalories(mealToEdit.calories);
      setCaloriesManuallyEdited(true);
      setProtein(mealToEdit.protein100Grams);
      setCarbs(mealToEdit.carbs100Grams);
      setFat(mealToEdit.fat100Grams);
    } else {
      resetForm();
    }
  }, [mealToEdit, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSubmitting) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, isSubmitting, onClose]);

  const hasAnyMacro = protein !== '' || carbs !== '' || fat !== '';
  const estimatedCalories =
    Math.round(((Number(protein) || 0) * 4 + (Number(carbs) || 0) * 4 + (Number(fat) || 0) * 9) * 10) /
    10;

  // Auto-suggest calories from macros (4/4/9) until user edits calories directly
  useEffect(() => {
    if (!caloriesManuallyEdited) {
      if (hasAnyMacro) {
        setCalories(estimatedCalories);
      } else {
        setCalories('');
      }
    }
  }, [estimatedCalories, hasAnyMacro, caloriesManuallyEdited]);

  if (!isOpen) return null;

  const numericCalories = calories === '' ? null : Number(calories);
  const diffPct =
    numericCalories !== null && estimatedCalories > 0
      ? Math.abs(numericCalories - estimatedCalories) / estimatedCalories
      : 0;
  const showCaloriesWarning =
    numericCalories !== null &&
    hasAnyMacro &&
    ((estimatedCalories > 0 && diffPct > 0.1) ||
      (estimatedCalories === 0 && numericCalories > 0));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Please enter a meal name.');
      return;
    }
    if (calories === '' || protein === '' || carbs === '' || fat === '') {
      toast.error('Please fill in calories, protein, carbs, and fat per 100g.');
      return;
    }

    try {
      setIsSubmitting(true);

      const payload: CreateCustomMealPayload = {
        name: name.trim(),
        calories: Number(calories),
        protein100Grams: Number(protein),
        carbs100Grams: Number(carbs),
        fat100Grams: Number(fat),
      };

      if (mealToEdit) {
        await customMealsApi.update(mealToEdit.id, payload);
        toast.success(`Updated "${payload.name}"`);
      } else {
        await customMealsApi.create(payload);
        toast.success(`Created "${payload.name}"`);
      }

      try {
        await onSuccess();
      } finally {
        resetForm();
        onClose();
      }
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } }; message?: string };
      toast.error(
        axiosErr.response?.data?.message || axiosErr.message || 'Failed to save custom meal.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/50"
      role="dialog"
      aria-modal="true"
      aria-labelledby="custom-meal-modal-title"
      onClick={() => {
        if (!isSubmitting) onClose();
      }}
    >
      <div
        className="relative w-full max-w-lg bg-white border border-slate-200 rounded-t-xl sm:rounded-xl overflow-hidden flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 bg-white">
          <div>
            <h2 id="custom-meal-modal-title" className="text-base font-bold text-slate-900">
              {mealToEdit ? 'Edit custom meal' : 'New custom meal'}
            </h2>
            <p className="text-xs text-slate-600">Nutrition values per 100 grams</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-[36px] flex items-center justify-center text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto">
          <div>
            <label htmlFor="meal-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Meal name
            </label>
            <input
              id="meal-name"
              type="text"
              required
              placeholder="e.g. Greek yogurt bowl"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="ct-input w-full px-3.5 py-2.5 placeholder:text-slate-500"
            />
          </div>

          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-700">
                Macronutrients per 100g
              </span>
              {hasAnyMacro && (
                <button
                  type="button"
                  onClick={() => {
                    setCalories(estimatedCalories);
                    setCaloriesManuallyEdited(false);
                  }}
                  className="text-xs font-semibold text-green-700 hover:text-green-800 hover:underline"
                >
                  Est. {estimatedCalories} kcal
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="meal-protein" className="block text-xs text-slate-700 font-medium mb-1">
                  Protein (g)
                </label>
                <input
                  id="meal-protein"
                  type="number"
                  step="0.1"
                  min="0"
                  required
                  placeholder="0"
                  value={protein}
                  onChange={(e) => setProtein(e.target.value === '' ? '' : Number(e.target.value))}
                  className="ct-input w-full px-3 py-2"
                />
              </div>

              <div>
                <label htmlFor="meal-carbs" className="block text-xs text-slate-700 font-medium mb-1">
                  Carbohydrates (g)
                </label>
                <input
                  id="meal-carbs"
                  type="number"
                  step="0.1"
                  min="0"
                  required
                  placeholder="0"
                  value={carbs}
                  onChange={(e) => setCarbs(e.target.value === '' ? '' : Number(e.target.value))}
                  className="ct-input w-full px-3 py-2"
                />
              </div>

              <div>
                <label htmlFor="meal-fat" className="block text-xs text-slate-700 font-medium mb-1">
                  Fat (g)
                </label>
                <input
                  id="meal-fat"
                  type="number"
                  step="0.1"
                  min="0"
                  required
                  placeholder="0"
                  value={fat}
                  onChange={(e) => setFat(e.target.value === '' ? '' : Number(e.target.value))}
                  className="ct-input w-full px-3 py-2"
                />
              </div>

              <div>
                <label htmlFor="meal-calories" className="block text-xs text-slate-700 font-medium mb-1">
                  Calories (kcal)
                </label>
                <input
                  id="meal-calories"
                  type="number"
                  step="0.1"
                  min="0"
                  required
                  placeholder="Auto from macros"
                  value={calories}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val === '') {
                      setCalories('');
                      setCaloriesManuallyEdited(false);
                    } else {
                      setCalories(Number(val));
                      setCaloriesManuallyEdited(true);
                    }
                  }}
                  className="ct-input w-full px-3 py-2"
                />
              </div>
            </div>

            {showCaloriesWarning && (
              <div
                role="status"
                className="flex items-start gap-2 p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs"
              >
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
                <span>
                  Entered calories ({numericCalories} kcal) differ from the 4/4/9 macro estimate (
                  {estimatedCalories} kcal) by more than 10%.
                </span>
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] sm:min-h-[38px] px-4 py-2 text-sm font-semibold text-slate-700 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="min-h-[44px] sm:min-h-[38px] inline-flex items-center gap-1.5 px-5 py-2 text-sm font-semibold text-white bg-green-700 hover:bg-green-800 disabled:opacity-50 rounded-lg transition-colors"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  <span>{mealToEdit ? 'Save changes' : 'Create meal'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
