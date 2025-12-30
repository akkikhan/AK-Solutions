import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User } from '../types';
import { 
  authService, 
  AuthResult, 
  AuthErrorCode,
  getAuthProviderName 
} from '../services/auth-service';

interface AuthState {
  // State
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  errorCode: AuthErrorCode | null;
  authProvider: string;
  sessionExpiresAt: Date | null;
  
  // Actions
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<boolean>;
  clearError: () => void;
  updateCredits: (amount: number) => void;
  refreshSession: () => Promise<boolean>;
  checkSession: () => boolean;
  setUser: (user: User) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      // Initial state
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
      errorCode: null,
      authProvider: getAuthProviderName(),
      sessionExpiresAt: null,

      login: async (email: string, password: string): Promise<boolean> => {
        set({ isLoading: true, error: null, errorCode: null });
        
        try {
          const result: AuthResult = await authService.login({ email, password });
          
          if (result.success && result.user) {
            set({ 
              user: result.user, 
              isAuthenticated: true, 
              isLoading: false,
              error: null,
              errorCode: null,
              sessionExpiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
            });
            return true;
          } else {
            set({ 
              error: result.error || 'Login failed',
              errorCode: result.errorCode || null,
              isLoading: false,
              isAuthenticated: false,
              user: null,
            });
            return false;
          }
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred';
          set({ 
            error: errorMessage,
            errorCode: 'NETWORK_ERROR',
            isLoading: false,
            isAuthenticated: false,
            user: null,
          });
          return false;
        }
      },

      logout: async (): Promise<void> => {
        try {
          await authService.logout();
        } catch (error) {
          console.error('Logout error:', error);
        } finally {
          set({ 
            user: null, 
            isAuthenticated: false, 
            error: null,
            errorCode: null,
            sessionExpiresAt: null,
          });
        }
      },

      register: async (email: string, password: string, name: string): Promise<boolean> => {
        set({ isLoading: true, error: null, errorCode: null });
        
        try {
          const result: AuthResult = await authService.register({ email, password, name });
          
          if (result.success && result.user) {
            set({ 
              user: result.user, 
              isAuthenticated: true, 
              isLoading: false,
              error: null,
              errorCode: null,
              sessionExpiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
            });
            return true;
          } else {
            set({ 
              error: result.error || 'Registration failed',
              errorCode: result.errorCode || null,
              isLoading: false,
              isAuthenticated: false,
              user: null,
            });
            return false;
          }
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred';
          set({ 
            error: errorMessage,
            errorCode: 'NETWORK_ERROR',
            isLoading: false,
            isAuthenticated: false,
            user: null,
          });
          return false;
        }
      },

      clearError: (): void => {
        set({ error: null, errorCode: null });
      },

      updateCredits: (amount: number): void => {
        const { user } = get();
        if (user) {
          const newCredits = Math.max(0, user.credits + amount);
          set({ user: { ...user, credits: newCredits } });
          
          // Sync with server (fire and forget)
          fetch('/api/auth/credits', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId: user.id, amount }),
          }).catch(err => console.error('Failed to sync credits:', err));
        }
      },

      refreshSession: async (): Promise<boolean> => {
        const result = await authService.refreshSession();
        if (result.success && result.user) {
          set({ 
            user: result.user,
            isAuthenticated: true,
            sessionExpiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
          });
          return true;
        }
        // Session expired - log out
        set({
          user: null,
          isAuthenticated: false,
          sessionExpiresAt: null,
        });
        return false;
      },

      checkSession: (): boolean => {
        const { sessionExpiresAt, isAuthenticated } = get();
        if (!isAuthenticated || !sessionExpiresAt) return false;
        
        const isValid = new Date(sessionExpiresAt) > new Date();
        if (!isValid) {
          // Session expired
          set({
            user: null,
            isAuthenticated: false,
            sessionExpiresAt: null,
            error: 'Your session has expired. Please log in again.',
            errorCode: 'SESSION_EXPIRED',
          });
        }
        return isValid;
      },

      setUser: (user: User): void => {
        set({ user, isAuthenticated: true });
      },
    }),
    {
      name: 'primus-auth-storage',
      partialize: (state) => ({ 
        user: state.user, 
        isAuthenticated: state.isAuthenticated,
        sessionExpiresAt: state.sessionExpiresAt,
      }),
    }
  )
);

// Hook to check session on app load
export function useSessionCheck() {
  const { checkSession, refreshSession, isAuthenticated } = useAuthStore();
  
  if (typeof window !== 'undefined' && isAuthenticated) {
    const isValid = checkSession();
    if (!isValid) {
      // Try to refresh
      refreshSession();
    }
  }
}

export default useAuthStore;
