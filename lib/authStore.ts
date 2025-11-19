/**
 * Authentication Store using Zustand
 * 
 * Global state management for authentication:
 * - User data (persisted in localStorage)
 * - Authentication status
 * - Loading states
 * - Login/logout actions
 */

import { create } from 'zustand';
import { authService } from './authService';
import type { User, LoginRequest, RegisterRequest } from './types';
import { getErrorMessage } from './apiClient';

interface AuthState {
  // State
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;

  // Actions
  login: (credentials: LoginRequest) => Promise<void>;
  loginWithGoogle: (googleToken: string) => Promise<void>;
  register: (userData: RegisterRequest) => Promise<void>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
  clearError: () => void;
}

// LocalStorage keys
const USER_STORAGE_KEY = 'emailclient_user';

// Helper functions for localStorage
const saveUserToStorage = (user: User | null) => {
  if (typeof window !== 'undefined') {
    if (user) {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(USER_STORAGE_KEY);
    }
  }
};

const loadUserFromStorage = (): User | null => {
  if (typeof window !== 'undefined') {
    const stored = localStorage.getItem(USER_STORAGE_KEY);
    if (stored) {
      try {
        return JSON.parse(stored) as User;
      } catch {
        localStorage.removeItem(USER_STORAGE_KEY);
        return null;
      }
    }
  }
  return null;
};

export const useAuthStore = create<AuthState>((set) => ({
  // Initial State - Start with loading true to prevent premature redirect
  user: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,

  // Login with email/password
  login: async (credentials: LoginRequest) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authService.login(credentials);
      const user = response.data.user;
      saveUserToStorage(user);
      set({
        user,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });
    } catch (error) {
      saveUserToStorage(null);
      set({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: getErrorMessage(error),
      });
      throw error;
    }
  },

  // Login with Google
  loginWithGoogle: async (googleToken: string) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authService.loginWithGoogle(googleToken);
      const user = response.data.user;
      saveUserToStorage(user);
      set({
        user,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });
    } catch (error) {
      saveUserToStorage(null);
      set({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: getErrorMessage(error),
      });
      throw error;
    }
  },

  // Register
  register: async (userData: RegisterRequest) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authService.register(userData);
      const user = response.data.user;
      saveUserToStorage(user);
      set({
        user,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });
    } catch (error) {
      saveUserToStorage(null);
      set({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: getErrorMessage(error),
      });
      throw error;
    }
  },

  // Logout
  logout: async () => {
    set({ isLoading: true });
    try {
      await authService.logout();
      saveUserToStorage(null);
      set({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
      });
    } catch (error) {
      console.error('Logout error:', error);
      // Clear state even if logout API fails
      saveUserToStorage(null);
      set({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
      });
    }
  },

  // Check authentication status (restore session)
  checkAuth: async () => {
    // Check if we have user in storage and refresh token
    const storedUser = loadUserFromStorage();

    if (!storedUser || !authService.canRestoreSession()) {
      saveUserToStorage(null);
      set({ user: null, isAuthenticated: false, isLoading: false });
      return;
    }

    // User and refresh token exist, restore session immediately
    set({
      user: storedUser,
      isAuthenticated: true,
      isLoading: false,
      error: null
    });
  },

  // Clear error
  clearError: () => set({ error: null }),
}));
