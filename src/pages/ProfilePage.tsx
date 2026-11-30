import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { profileApi } from '../services/api';
import { 
  User, 
  Activity, 
  Scale, 
  Ruler, 
  Calendar, 
  Heart, 
  Save, 
  Trash2, 
  Loader2, 
  CheckCircle2, 
  AlertCircle,
  Target
} from 'lucide-react';
import type { ActivityLevel, GenderType, ProfileUpdatePayload } from '../types';

export const ProfilePage: React.FC = () => {
  const { profile, refreshProfile, logout, username } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [heightCm, setHeightCm] = useState<number | ''>('');
  const [weightKg, setWeightKg] = useState<number | ''>('');
  const [age, setAge] = useState<number | ''>('');
  const [gender, setGender] = useState<GenderType>('MALE');
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>('SEDENTARY');

  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (profile) {
      setFullName(profile.fullName || '');
      setHeightCm(profile.heightCm ?? '');
      setWeightKg(profile.weightKg ?? '');
      setAge(profile.age ?? '');
      if (profile.gender) setGender(profile.gender);
      if (profile.activityLevel) setActivityLevel(profile.activityLevel);
    }
  }, [profile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveSuccess(false);
    setErrorMessage(null);

    try {
      setIsSaving(true);
      const payload: ProfileUpdatePayload = {
        fullName: fullName.trim() || undefined,
        heightCm: heightCm === '' ? undefined : Number(heightCm),
        weightKg: weightKg === '' ? undefined : Number(weightKg),
        age: age === '' ? undefined : Number(age),
        gender,
        activityLevel,
      };

      await profileApi.updateProfilePut(payload);
      await refreshProfile();
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err: any) {
      setErrorMessage(
        err.response?.data?.message || 'Failed to update profile. Please verify your inputs.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    const confirmation = prompt(
      `Warning: This will permanently delete your account and all nutrition logs!\nType "${username}" to confirm:`
    );

    if (confirmation !== username) {
      if (confirmation !== null) alert('Username did not match. Deletion cancelled.');
      return;
    }

    try {
      setIsDeleting(true);
      await profileApi.deleteAccount();
      await logout();
      navigate('/login');
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to delete account.');
      setIsDeleting(false);
    }
  };

  const getBmiBadge = (bmi: number | null) => {
    if (!bmi) return null;
    if (bmi < 18.5) {
      return { text: 'Underweight', color: 'text-amber-800 bg-amber-50 border-amber-200' };
    }
    if (bmi < 25) {
      return { text: 'Healthy Weight', color: 'text-emerald-800 bg-emerald-50 border-emerald-200' };
    }
    if (bmi < 30) {
      return { text: 'Overweight', color: 'text-amber-800 bg-amber-50 border-amber-200' };
    }
    return { text: 'Obese', color: 'text-rose-800 bg-rose-50 border-rose-200' };
  };

  const bmiBadge = getBmiBadge(profile?.bmi ?? null);

  const activityOptions: { value: ActivityLevel; title: string; desc: string; multiplier: string }[] = [
    { value: 'SEDENTARY', title: 'Sedentary', desc: 'Little to no exercise, desk work', multiplier: '1.2x' },
    { value: 'LIGHTLY_ACTIVE', title: 'Lightly Active', desc: 'Light exercise 1-3 days/week', multiplier: '1.38x' },
    { value: 'MODERATELY_ACTIVE', title: 'Moderately Active', desc: 'Moderate workout 3-5 days/week', multiplier: '1.55x' },
    { value: 'VERY_ACTIVE', title: 'Very Active', desc: 'Hard training 6-7 days/week', multiplier: '1.73x' },
    { value: 'EXTRA_ACTIVE', title: 'Extra Active', desc: 'Very physical job or athletic training', multiplier: '1.9x' },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 sm:space-y-8 animate-in fade-in duration-200">
      {/* Page Header */}
      <div className="pb-4 border-b border-slate-200/80">
        <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200/60 inline-flex items-center gap-1 mb-1">
          <User className="w-3 h-3 text-emerald-600" />
          Clinical Biometrics
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Profile & Nutritional Goals
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Calculates your Mifflin-St Jeor Basal Metabolic Rate (BMR) and daily maintenance calories.
        </p>
      </div>

      {/* Metrics Highlights Card */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Target Calories */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase font-bold text-slate-500 tracking-wider">
              Daily Target Calories
            </span>
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-700">
              <Target className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline space-x-1.5">
            <span className="text-3xl font-black text-slate-900">
              {profile?.targetCalories ? profile.targetCalories.toLocaleString() : '---'}
            </span>
            <span className="text-xs font-semibold text-slate-500">kcal / day</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">
            Target energy for weight maintenance.
          </p>
        </div>

        {/* BMI Card */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase font-bold text-slate-500 tracking-wider">
              Body Mass Index (BMI)
            </span>
            <div className="p-2 rounded-xl bg-blue-50 text-blue-700">
              <Activity className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline space-x-2">
            <span className="text-3xl font-black text-slate-900">
              {profile?.bmi ? profile.bmi.toFixed(1) : '---'}
            </span>
            {bmiBadge && (
              <span className={`px-2 py-0.5 rounded-full text-xs font-bold border ${bmiBadge.color}`}>
                {bmiBadge.text}
              </span>
            )}
          </div>
          <p className="text-[11px] text-slate-400 mt-2">
            Healthy medical reference: 18.5 – 24.9.
          </p>
        </div>

        {/* Completeness */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase font-bold text-slate-500 tracking-wider">
              Profile Completeness
            </span>
            <div className="p-2 rounded-xl bg-amber-50 text-amber-700">
              <Heart className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            {profile?.profileComplete ? (
              <div className="flex items-center space-x-1.5 text-emerald-700 font-bold text-base">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Biometrics Active</span>
              </div>
            ) : (
              <div className="flex items-center space-x-1.5 text-amber-700 font-bold text-sm">
                <AlertCircle className="w-4 h-4" />
                <span>Missing Biometrics</span>
              </div>
            )}
            <p className="text-[11px] text-slate-400 mt-1">
              {profile?.profileComplete 
                ? 'All metabolic indicators calibrated.'
                : 'Complete height, weight and age to calculate targets.'}
            </p>
          </div>
        </div>
      </div>

      {/* Main Biometrics Form */}
      <form onSubmit={handleSubmit} className="bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-7 shadow-xs space-y-5">
        <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
          Biometric Parameters
        </h2>

        {saveSuccess && (
          <div className="flex items-center space-x-2 p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs font-semibold">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
            <span>Profile and calorie target recalculated successfully.</span>
          </div>
        )}

        {errorMessage && (
          <div className="flex items-center space-x-2 p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Username & Full Name */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
              Account Username
            </label>
            <input
              type="text"
              disabled
              value={username || ''}
              className="w-full px-3.5 py-2 bg-slate-100 border border-slate-200 rounded-xl text-slate-500 text-sm cursor-not-allowed"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
              Full Name
            </label>
            <input
              type="text"
              placeholder="e.g. John Doe"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>

        {/* Height, Weight, Age, Gender */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
              Height (cm)
            </label>
            <div className="relative">
              <Ruler className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
              <input
                type="number"
                step="0.1"
                min="50"
                max="260"
                required
                placeholder="e.g. 175"
                value={heightCm}
                onChange={(e) => setHeightCm(e.target.value === '' ? '' : Number(e.target.value))}
                className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
              Weight (kg)
            </label>
            <div className="relative">
              <Scale className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
              <input
                type="number"
                step="0.1"
                min="20"
                max="350"
                required
                placeholder="e.g. 70"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value === '' ? '' : Number(e.target.value))}
                className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
              Age (Years)
            </label>
            <div className="relative">
              <Calendar className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
              <input
                type="number"
                min="10"
                max="120"
                required
                placeholder="e.g. 25"
                value={age}
                onChange={(e) => setAge(e.target.value === '' ? '' : Number(e.target.value))}
                className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
              Biological Gender
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(['MALE', 'FEMALE'] as GenderType[]).map((g) => (
                <button
                  type="button"
                  key={g}
                  onClick={() => setGender(g)}
                  className={`py-2 text-xs font-bold rounded-xl border transition-all ${
                    gender === g
                      ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {g === 'MALE' ? 'Male' : 'Female'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Activity Level */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2">
            Activity Level & Daily Lifestyle
          </label>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {activityOptions.map((opt) => {
              const isSelected = activityLevel === opt.value;
              return (
                <button
                  type="button"
                  key={opt.value}
                  onClick={() => setActivityLevel(opt.value)}
                  className={`p-3.5 rounded-xl border text-left transition-all flex flex-col justify-between ${
                    isSelected
                      ? 'bg-emerald-50/70 border-emerald-600 ring-1 ring-emerald-600 shadow-xs'
                      : 'bg-white border-slate-200/80 hover:bg-slate-50'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-slate-900">{opt.title}</span>
                      <span className="text-[10px] font-bold text-emerald-800 px-1.5 py-0.5 rounded bg-emerald-100/70">
                        {opt.multiplier}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1">{opt.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Submit */}
        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={isSaving}
            className="flex items-center space-x-1.5 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-bold text-xs sm:text-sm shadow-xs transition-all"
          >
            {isSaving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Save Biometrics</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Danger Zone */}
      <div className="bg-white border border-rose-200 rounded-2xl p-5 shadow-xs">
        <h3 className="text-sm font-bold text-rose-700">Account Management</h3>
        <p className="text-xs text-slate-500 mt-0.5">
          Permanently delete your profile and wipe all logged food items and custom meals.
        </p>
        <button
          onClick={handleDeleteAccount}
          disabled={isDeleting}
          className="mt-3 flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold transition-colors"
        >
          {isDeleting ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Trash2 className="w-3.5 h-3.5" />
          )}
          <span>Delete Account</span>
        </button>
      </div>
    </div>
  );
};
