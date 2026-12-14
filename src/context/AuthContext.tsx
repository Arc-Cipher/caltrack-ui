import React, { createContext, useContext, useState, useEffect } from 'react';
import { authApi, profileApi, TOKEN_STORAGE_KEY, USERNAME_STORAGE_KEY } from '../services/api';
import type { ProfileResponse } from '../types';

interface AuthContextType {
  token: string | null;
  username: string | null;
  profile: ProfileResponse | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (identifier: string, password: string) => Promise<void>;
  requestOtp: (username: string, email: string, password: string) => Promise<string>;
  verifyOtp: (email: string, otp: string) => Promise<{ username: string }>;
  forgotPassword: (email: string) => Promise<string>;
  resetPassword: (email: string, otp: string, newPassword: string) => Promise<string>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_STORAGE_KEY));
  const [username, setUsername] = useState<string | null>(() => localStorage.getItem(USERNAME_STORAGE_KEY));
  const [profile, setProfile] = useState<ProfileResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const fetchProfile = async () => {
    try {
      const data = await profileApi.getProfile();
      setProfile(data);
      if (data.username) {
        setUsername(data.username);
        localStorage.setItem(USERNAME_STORAGE_KEY, data.username);
      }
    } catch (err) {
      console.error('Failed to fetch user profile:', err);
    }
  };

  useEffect(() => {
    const initAuth = async () => {
      if (token) {
        await fetchProfile();
      }
      setIsLoading(false);
    };

    initAuth();

    const handleExpired = () => {
      setToken(null);
      setUsername(null);
      setProfile(null);
    };

    window.addEventListener('caltrack-auth-expired', handleExpired);
    return () => window.removeEventListener('caltrack-auth-expired', handleExpired);
  }, [token]);

  const login = async (identifier: string, password: string) => {
    const response = await authApi.login({ identifier, password });
    localStorage.setItem(TOKEN_STORAGE_KEY, response.jwt);
    setToken(response.jwt);
    try {
      const p = await profileApi.getProfile();
      setProfile(p);
      if (p.username) {
        localStorage.setItem(USERNAME_STORAGE_KEY, p.username);
        setUsername(p.username);
      }
    } catch {
      localStorage.setItem(USERNAME_STORAGE_KEY, identifier);
      setUsername(identifier);
    }
  };

  const requestOtp = async (user: string, email: string, password: string) => {
    return authApi.requestOtp({ username: user, email, password });
  };

  const verifyOtp = async (email: string, otp: string) => {
    return authApi.verifyOtp({ email, otp });
  };

  const forgotPassword = async (email: string) => {
    return authApi.forgotPassword({ email });
  };

  const resetPassword = async (email: string, otp: string, newPassword: string) => {
    return authApi.resetPassword({ email, otp, newPassword });
  };

  const logout = async () => {
    // Always clear local state first so the UI responds instantly
    const tokenToBlacklist = localStorage.getItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USERNAME_STORAGE_KEY);
    setToken(null);
    setUsername(null);
    setProfile(null);
    // Then tell backend to add JWT to Redis blacklist (best-effort — don't block on failure)
    if (tokenToBlacklist) {
      try {
        await authApi.logout(tokenToBlacklist);
      } catch (err) {
        console.warn('Server-side logout failed (token may already be expired):', err);
      }
    }
  };

  const refreshProfile = async () => {
    if (token) {
      await fetchProfile();
    }
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        username,
        profile,
        isAuthenticated: !!token,
        isLoading,
        login,
        requestOtp,
        verifyOtp,
        forgotPassword,
        resetPassword,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
