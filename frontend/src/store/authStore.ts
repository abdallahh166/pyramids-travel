import { create } from 'zustand';
import { authService } from '@/services/authService';
import type { User } from '@/types/auth.types';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isLoading: boolean;
  initialize: () => Promise<void>;
  signIn: (username: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()((set) => ({
  user: null,
  isAuthenticated: false,
  isAdmin: false,
  isLoading: true,

  initialize: async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      localStorage.removeItem('refreshToken');
      set({ user: null, isAuthenticated: false, isAdmin: false, isLoading: false });
      return;
    }
    try {
      const user = await authService.validateToken();
      const isAdmin = user?.role === 'Admin' || user?.role === 'SuperAdmin';
      set({ user, isAuthenticated: true, isAdmin, isLoading: false });
    } catch {
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
      set({ user: null, isAuthenticated: false, isAdmin: false, isLoading: false });
    }
  },

  signIn: async (username: string, password: string) => {
    const response = await authService.login({ username, password });
    localStorage.setItem('token', response.token);
    if (response.refreshToken) localStorage.setItem('refreshToken', response.refreshToken);
    const isAdmin = response.user?.role === 'Admin' || response.user?.role === 'SuperAdmin';
    set({ user: response.user, isAuthenticated: true, isAdmin, isLoading: false });
  },

  signOut: async () => {
    try {
      await authService.logout();
    } catch {
      // Ignore logout errors
    }
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    set({ user: null, isAuthenticated: false, isAdmin: false, isLoading: false });
  },
}));
