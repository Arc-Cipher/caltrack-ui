import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import {
  Activity,
  Scale,
  Ruler,
  Calendar,
  Save,
  Trash2,
  Loader2,
  Target,
  AlertTriangle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { profileApi } from '../services/api';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { ErrorState, SkeletonBlock } from '../components/PageState';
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

  const [isInitialLoading, setIsInitialLoading] = useState(!profile);
  const [loadError, setLoadError] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  useEffect(() => {
    document.title = 'Profile — CalTrack';
  }, []);

  const ensureProfileLoaded = useCallback(async () => {
    try {
      setIsInitialLoading(true);
      setLoadError(false);
      await profileApi.getProfile();
      await refreshProfile();
    } catch (err) {
      console.error('Failed to load profile:', err);
      setLoadError(true);
      toast.error('Failed to load profile.');
    } finally {
      setIsInitialLoading(false);
    }
  }, [refreshProfile]);

  useEffect(() => {
    if (!profile) {
      ensureProfileLoaded();
    } else {
      setIsInitialLoading(false);
      setLoadError(false);
    }
  }, [profile, ensureProfileLoaded]);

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
      toast.success('Profile saved and daily calorie target updated.');
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      toast.error(
        axiosErr.response?.data?.message || 'Failed to update profile. Please check your inputs.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    try {
      await profileApi.deleteAccount();
      toast.success('Your account has been deleted.');
      await logout();
      navigate('/login');
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      toast.error(axiosErr.response?.data?.message || 'Failed to delete account.');
      throw err;
    }
  };

  const getBmiBadge = (bmi: number | null) => {
    if (!bmi) return null;
    if (bmi < 18.5) {
      return { text: 'Underweight', color: 'text-amber-800 bg-amber-50 border-amber-200' };
    }
    if (bmi < 25) {
      return { text: 'Normal', color: 'text-green-800 bg-green-50 border-green-200' };
    }
    if (bmi < 30) {
      return { text: 'Overweight', color: 'text-amber-800 bg-amber-50 border-amber-200' };
    }
    return { text: 'Obese', color: 'text-amber-900 bg-amber-100 border-amber-300' };
  };

  const bmiBadge = getBmiBadge(profile?.bmi ?? null);

  const activityOptions: { value: ActivityLevel; title: string; desc: string; multiplier: string }[] = [
    { value: 'SEDENTARY', title: 'Sedentary', desc: 'Little to no exercise, desk work', multiplier: '1.2x' },
    { value: 'LIGHTLY_ACTIVE', title: 'Lightly active', desc: 'Light exercise 1–3 days/week', multiplier: '1.38x' },
    { value: 'MODERATELY_ACTIVE', title: 'Moderately active', desc: 'Moderate exercise 3–5 days/week', multiplier: '1.55x' },
    { value: 'VERY_ACTIVE', title: 'Very active', desc: 'Hard training 6–7 days/week', multiplier: '1.73x' },
    { value: 'EXTRA_ACTIVE', title: 'Extra active', desc: 'Physical job or intense training', multiplier: '1.9x' },
  ];

  return (
    <div className="ct-container py-6 sm:py-8 space-y-6">
      {/* Header */}
      <div className="pb-5 border-b border-slate-200">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
          Profile & goals
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Update your measurements and activity level to calculate your daily calorie target.
        </p>
      </div>

      {isInitialLoading && !profile ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <SkeletonBlock className="h-28" />
            <SkeletonBlock className="h-28" />
          </div>
          <SkeletonBlock className="h-96" />
        </div>
      ) : loadError && !profile ? (
        <ErrorState
          message="Could not load your profile details."
          onRetry={ensureProfileLoaded}
        />
      ) : (
        <>
          {profile && !profile.profileComplete && (
            <div className="flex items-start gap-2.5 p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-sm">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
              <span>
                Add your height, weight, and age below to calculate your daily calorie target.
              </span>
            </div>
          )}

          {/* Two clean metric summary cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="ct-card p-5 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-600">
                  Daily calorie target
                </span>
                <Target className="w-4 h-4 text-green-700" />
              </div>
              <div className="mt-3 flex items-baseline gap-1.5">
                <span className="text-3xl font-bold text-slate-900 tabular-nums">
                  {profile?.targetCalories ? profile.targetCalories.toLocaleString() : '—'}
                </span>
                <span className="text-xs font-medium text-slate-600">kcal / day</span>
              </div>
              <p className="text-xs text-slate-600 mt-1.5">
                Estimated maintenance calories based on your profile.
              </p>
            </div>

            <div className="ct-card p-5 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-600">
                  Body mass index (BMI)
                </span>
                <Activity className="w-4 h-4 text-green-700" />
              </div>
              <div className="mt-3 flex items-center gap-2.5">
                <span className="text-3xl font-bold text-slate-900 tabular-nums">
                  {profile?.bmi ? profile.bmi.toFixed(1) : '—'}
                </span>
                {bmiBadge && (
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${bmiBadge.color}`}>
                    {bmiBadge.text}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600 mt-1.5">
                Healthy reference range: 18.5 – 24.9.
              </p>
            </div>
          </div>

          {/* Profile Form */}
          <form onSubmit={handleSubmit} className="ct-card p-5 sm:p-6 space-y-5">
            <h2 className="text-base font-bold text-slate-900 border-b border-slate-200 pb-3">
              Personal details
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="profile-username" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Username
                </label>
                <input
                  id="profile-username"
                  type="text"
                  disabled
                  value={username || ''}
                  className="ct-input w-full px-3.5 py-2.5 bg-slate-100 text-slate-600 cursor-not-allowed"
                />
              </div>

              <div>
                <label htmlFor="profile-fullname" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Full name
                </label>
                <input
                  id="profile-fullname"
                  type="text"
                  placeholder="Enter your name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="ct-input w-full px-3.5 py-2.5 placeholder:text-slate-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label htmlFor="profile-height" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Height (cm)
                </label>
                <div className="relative">
                  <Ruler className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
                  <input
                    id="profile-height"
                    type="number"
                    step="0.1"
                    min="50"
                    max="260"
                    required
                    placeholder="175"
                    value={heightCm}
                    onChange={(e) => setHeightCm(e.target.value === '' ? '' : Number(e.target.value))}
                    className="ct-input w-full pl-10 pr-3 py-2.5 placeholder:text-slate-500"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="profile-weight" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Weight (kg)
                </label>
                <div className="relative">
                  <Scale className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
                  <input
                    id="profile-weight"
                    type="number"
                    step="0.1"
                    min="20"
                    max="350"
                    required
                    placeholder="70"
                    value={weightKg}
                    onChange={(e) => setWeightKg(e.target.value === '' ? '' : Number(e.target.value))}
                    className="ct-input w-full pl-10 pr-3 py-2.5 placeholder:text-slate-500"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="profile-age" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Age (years)
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
                  <input
                    id="profile-age"
                    type="number"
                    min="10"
                    max="120"
                    required
                    placeholder="25"
                    value={age}
                    onChange={(e) => setAge(e.target.value === '' ? '' : Number(e.target.value))}
                    className="ct-input w-full pl-10 pr-3 py-2.5 placeholder:text-slate-500"
                  />
                </div>
              </div>

              <div>
                <span className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Sex
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {(['MALE', 'FEMALE'] as GenderType[]).map((g) => (
                    <button
                      type="button"
                      key={g}
                      onClick={() => setGender(g)}
                      className={`min-h-[44px] text-sm font-semibold rounded-lg border transition-colors ${
                        gender === g
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {g === 'MALE' ? 'Male' : 'Female'}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <span className="block text-xs font-semibold text-slate-700 mb-2">
                Activity level
              </span>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {activityOptions.map((opt) => {
                  const isSelected = activityLevel === opt.value;
                  return (
                    <button
                      type="button"
                      key={opt.value}
                      onClick={() => setActivityLevel(opt.value)}
                      className={`min-h-[44px] p-3.5 rounded-lg border text-left transition-colors ${
                        isSelected
                          ? 'bg-green-50 border-green-700 ring-1 ring-green-700'
                          : 'bg-white border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-sm text-slate-900">{opt.title}</span>
                        <span className="text-xs font-semibold text-green-800 px-2 py-0.5 rounded bg-green-100">
                          {opt.multiplier}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-1">{opt.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Sticky full-width Save bar above mobile bottom nav; inline right-aligned on desktop */}
            <div className="sticky bottom-16 z-30 -mx-5 px-5 py-3 bg-white/95 backdrop-blur-xs border-t border-slate-200 md:static md:mx-0 md:px-0 md:py-0 md:pt-2 md:bg-transparent md:border-t-0 md:flex md:justify-end">
              <button
                type="submit"
                disabled={isSaving}
                className="ct-btn w-full md:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-green-700 hover:bg-green-800 text-white font-semibold text-sm transition-colors disabled:opacity-50"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>Save changes</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Danger Zone */}
          <div className="bg-white border border-red-200 rounded-xl p-5 sm:p-6 space-y-3">
            <div>
              <h2 className="text-base font-bold text-red-700">Delete account</h2>
              <p className="text-sm text-slate-600 mt-1">
                Permanently delete your account, food logs, and saved custom meals. This cannot be undone.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsDeleteDialogOpen(true)}
              className="min-h-[44px] sm:min-h-[38px] inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-semibold transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              <span>Delete account</span>
            </button>
          </div>
        </>
      )}

      <ConfirmDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        onConfirm={handleDeleteAccount}
        title="Delete your account?"
        description="This will permanently erase your profile, food logs, and custom meals."
        confirmLabel="Delete account"
        variant="danger"
        requireText={username || ''}
        requireTextLabel={`Type "${username || ''}" to confirm account deletion`}
      />
    </div>
  );
};
