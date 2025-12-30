// Primus Solutions - Authentication Store (Zustand)

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User } from '../types';
import { authenticateUser, mockUsers } from '../mock-data/users';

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
        
        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        const user = authenticateUser(email, password);
        
        if (user) {
          set({ user, isAuthenticated: true, isLoading: false });
          return true;
        } else {
          set({ 
            error: 'Invalid email or password. Try demo@primussolutions.ai / demo123',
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
        
        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        // Check if email already exists
        const existingUser = mockUsers.find(u => u.email === email);
        if (existingUser) {
          set({ 
            error: 'An account with this email already exists',
            isLoading: false 
          });
          return false;
        }
        
        // Create new user (mock)
        const newUser: User = {
          id: `user-${Date.now()}`,
          email,
          name,
          credits: 100, // Free credits for new users
          plan: 'free',
          createdAt: new Date(),
          lastLogin: new Date(),
        };
        
        set({ user: newUser, isAuthenticated: true, isLoading: false });
        return true;
      },

      clearError: () => {
        set({ error: null });
      },

      updateCredits: (amount: number) => {
        const { user } = get();
        if (user) {
          set({ user: { ...user, credits: user.credits + amount } });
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
