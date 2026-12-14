import axios from 'axios';
import type { InternalAxiosRequestConfig } from 'axios';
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
export const SERVER_WAKING_EVENT = 'caltrack-server-waking';

const apiBaseOrigin = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '');

const api = axios.create({
  baseURL: `${apiBaseOrigin}/api/v1`,
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Track requests taking > 3s (e.g. cold-start server wake-up)
const requestTimers = new WeakMap<InternalAxiosRequestConfig, ReturnType<typeof setTimeout>>();
const slowRequests = new Set<InternalAxiosRequestConfig>();

const emitSlowStatus = () => {
  window.dispatchEvent(
    new CustomEvent<boolean>(SERVER_WAKING_EVENT, {
      detail: slowRequests.size > 0,
    })
  );
};

const clearRequestTimer = (config?: InternalAxiosRequestConfig) => {
  if (!config) return;
  const timer = requestTimers.get(config);
  if (timer) {
    clearTimeout(timer);
    requestTimers.delete(config);
  }
  if (slowRequests.delete(config)) {
    emitSlowStatus();
  }
};

// Request interceptor to attach JWT token and start 3s slow-request timer
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    const timer = setTimeout(() => {
      slowRequests.add(config);
      emitSlowStatus();
    }, 3000);
    requestTimers.set(config, timer);

    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to clear slow-request timer and handle unauthenticated 401s
api.interceptors.response.use(
  (response) => {
    clearRequestTimer(response.config);
    return response;
  },
  (error) => {
    clearRequestTimer(error.config);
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
  login: async (credentials: { identifier: string; password: string }) => {
    const { data } = await api.post<AuthResponse>('/auth/login', credentials);
    return data;
  },
  requestOtp: async (payload: { username: string; email: string; password: string }) => {
    const { data } = await api.post<string>('/auth/register/request-otp', payload);
    return data;
  },
  verifyOtp: async (payload: { email: string; otp: string }) => {
    const { data } = await api.post<{ username: string }>('/auth/register/verify-otp', payload);
    return data;
  },
  forgotPassword: async (payload: { email: string }) => {
    const { data } = await api.post<string>('/auth/password/forgot', payload);
    return data;
  },
  resetPassword: async (payload: { email: string; otp: string; newPassword: string }) => {
    const { data } = await api.post<string>('/auth/password/reset', payload);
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
