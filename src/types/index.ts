export type GenderType = 'MALE' | 'FEMALE';

export type ActivityLevel = 
  | 'SEDENTARY'
  | 'LIGHTLY_ACTIVE'
  | 'MODERATELY_ACTIVE'
  | 'VERY_ACTIVE'
  | 'EXTRA_ACTIVE';

export type MealType = 
  | 'BREAKFAST'
  | 'BRUNCH'
  | 'LUNCH'
  | 'SNACKS'
  | 'DINNER';

export interface User {
  username: string;
}

export interface AuthResponse {
  jwt: string;
}

export interface ProfileResponse {
  username: string;
  fullName: string | null;
  heightCm: number | null;
  weightKg: number | null;
  age: number | null;
  gender: GenderType | null;
  activityLevel: ActivityLevel | null;
  bmi: number | null;
  targetCalories: number | null;
  profileComplete: boolean;
}

export interface ProfileUpdatePayload {
  fullName?: string;
  heightCm?: number;
  weightKg?: number;
  age?: number;
  gender?: GenderType;
  activityLevel?: ActivityLevel;
}

export interface DailySummary {
  date: string;
  targetCalories: number;
  consumedCalories: number;
  remainingCalories: number;
  totalProteinGrams: number;
  totalCarbsGrams: number;
  totalFatGrams: number;
}

export interface FoodLogItem {
  id: number;
  fdcId: number | null;
  customMealId: number | null;
  foodName: string;
  amount: number;
  calories: number;
  proteinGrams: number;
  carbsGrams: number;
  fatGrams: number;
  mealType: MealType;
  dateTime: string;
}

export interface CreateFoodLogPayload {
  amount: number;
  mealType: MealType;
  fdcId?: number;
  customMealId?: number;
  foodName?: string;
  logDate?: string;
}

export interface FoodSearchResult {
  fdcId: number;
  name: string;
  calories: number;
  proteinGrams: number;
  carbsGrams: number;
  fatGrams: number;
}

export interface CustomMeal {
  id: number;
  name: string;
  calories: number;
  protein100Grams: number;
  carbs100Grams: number;
  fat100Grams: number;
}

export interface CreateCustomMealPayload {
  name: string;
  calories: number;
  protein100Grams: number;
  carbs100Grams: number;
  fat100Grams: number;
}
