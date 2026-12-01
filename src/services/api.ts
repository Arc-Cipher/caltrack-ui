import axios from 'axios';
import type {
  AuthResponse,
  ProfileResponse,
  ProfileUpdatePayload,
  DailySummary,
  FoodLogItem,
  CreateFoodLogPayload,
  FoodSearchResult,
  CustomMeal,
  CreateCustomMealPayload,
} from '../types';

export const TOKEN_STORAGE_KEY = 'caltrack_jwt_token';
export const USERNAME_STORAGE_KEY = 'caltrack_username';

const api = axios.create({
  baseURL: '/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle unauthenticated 401s
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Don't clear on login attempt failures, only on protected resource failures
      const isAuthUrl = error.config?.url?.includes('/auth/');
      if (!isAuthUrl) {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
        localStorage.removeItem(USERNAME_STORAGE_KEY);
        window.dispatchEvent(new Event('caltrack-auth-expired'));
      }
    }
    return Promise.reject(error);
  }
);

// Auth Endpoints
export const authApi = {
  login: async (credentials: { username: string; password: string }) => {
    const { data } = await api.post<AuthResponse>('/auth/login', credentials);
    return data;
  },
  register: async (credentials: { username: string; password: string }) => {
    const { data } = await api.post<{ username: string }>('/auth/register', credentials);
    return data;
  },
  // Tells the backend to blacklist this JWT in Redis so it cannot be reused
  logout: async (token?: string) => {
    await api.post(
      '/auth/logout',
      null,
      token ? { headers: { Authorization: `Bearer ${token}` } } : undefined
    );
  },
};

// Profile Endpoints
export const profileApi = {
  getProfile: async () => {
    const { data } = await api.get<ProfileResponse>('/profile');
    return data;
  },
  updateProfilePut: async (payload: ProfileUpdatePayload) => {
    const { data } = await api.put<ProfileResponse>('/profile', payload);
    return data;
  },
  updateProfilePatch: async (payload: ProfileUpdatePayload) => {
    const { data } = await api.patch<ProfileResponse>('/profile', payload);
    return data;
  },
  deleteAccount: async () => {
    await api.delete('/profile');
  },
};

// Food Log Endpoints
export const foodLogApi = {
  getDailySummary: async (date?: string) => {
    const params = date ? { date } : {};
    const { data } = await api.get<DailySummary>('/food-logs/summary', { params });
    return data;
  },
  getUserLogs: async (date?: string) => {
    const params = date ? { date } : {};
    const { data } = await api.get<FoodLogItem[]>('/food-logs', { params });
    return data;
  },
  createLog: async (payload: CreateFoodLogPayload) => {
    const { data } = await api.post<FoodLogItem>('/food-logs', payload);
    return data;
  },
  deleteLog: async (id: number) => {
    const { data } = await api.delete<FoodLogItem>(`/food-logs/${id}`);
    return data;
  },
  searchFoods: async (query: string) => {
    const { data } = await api.get<FoodSearchResult[]>('/food-logs/search', {
      params: { q: query },
    });
    return data;
  },
};

// Custom Meals Endpoints
export const customMealsApi = {
  getAll: async () => {
    const { data } = await api.get<CustomMeal[]>('/custom-meals');
    return data;
  },
  getById: async (id: number) => {
    const { data } = await api.get<CustomMeal>(`/custom-meals/${id}`);
    return data;
  },
  create: async (payload: CreateCustomMealPayload) => {
    const { data } = await api.post<CustomMeal>('/custom-meals', payload);
    return data;
  },
  update: async (id: number, payload: CreateCustomMealPayload) => {
    const { data } = await api.put<CustomMeal>(`/custom-meals/${id}`, payload);
    return data;
  },
  delete: async (id: number) => {
    await api.delete(`/custom-meals/${id}`);
  },
};

export default api;
