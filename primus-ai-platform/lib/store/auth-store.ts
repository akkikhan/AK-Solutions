
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User } from '../types';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  register: (email: string, password: string, name: string) => Promise<boolean>;
  clearError: () => void;
  updateCredits: (amount: number) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      login: async (email: string, password: string) => {
        set({ isLoading: true, error: null });
        
        try {
          const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password }),
          });

          const data = await response.json();

          if (data.success && data.user) {
            set({ user: data.user, isAuthenticated: true, isLoading: false });
            return true;
          } else {
            set({ 
              error: data.error || 'Login failed',
              isLoading: false 
            });
            return false;
          }
        } catch (error) {
          set({ 
            error: 'Network error occurred',
            isLoading: false 
          });
          return false;
        }
      },

      logout: () => {
        set({ user: null, isAuthenticated: false, error: null });
      },

      register: async (email: string, password: string, name: string) => {
        set({ isLoading: true, error: null });
        
        try {
          const response = await fetch('/api/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password, name }),
          });

          const data = await response.json();

          if (data.success && data.user) {
            set({ user: data.user, isAuthenticated: true, isLoading: false });
            return true;
          } else {
            set({ 
              error: data.error || 'Registration failed',
              isLoading: false 
            });
            return false;
          }
        } catch (error) {
          set({ 
            error: 'Network error occurred',
            isLoading: false 
          });
          return false;
        }
      },

      clearError: () => {
        set({ error: null });
      },

      updateCredits: (amount: number) => {
        const { user } = get();
        if (user) {
          set({ user: { ...user, credits: user.credits + amount } });
          // Ideally sync with DB here too via API
        }
      },
    }),
    {
      name: 'primus-auth-storage',
      partialize: (state) => ({ 
        user: state.user, 
        isAuthenticated: state.isAuthenticated 
      }),
    }
  )
);

export default useAuthStore;
