// Auth Service Abstraction
// Provides a unified interface for authentication - currently mock, will be Azure AD later

import { User } from '@/lib/types';

// Auth Types
export interface AuthCredentials {
  email: string;
  password: string;
}

export interface RegisterData extends AuthCredentials {
  name: string;
}

export interface AuthResult {
  success: boolean;
  user?: User;
  error?: string;
  errorCode?: AuthErrorCode;
}

export type AuthErrorCode = 
  | 'INVALID_CREDENTIALS'
  | 'USER_NOT_FOUND'
  | 'EMAIL_ALREADY_EXISTS'
  | 'WEAK_PASSWORD'
  | 'NETWORK_ERROR'
  | 'SERVER_ERROR'
  | 'SESSION_EXPIRED'
  | 'UNAUTHORIZED'
  | 'VALIDATION_ERROR';

export interface Session {
  userId: string;
  email: string;
  expiresAt: Date;
  refreshToken?: string;
}

export interface AuthProvider {
  name: 'mock' | 'azure-ad' | 'auth0';
  login(credentials: AuthCredentials): Promise<AuthResult>;
  register(data: RegisterData): Promise<AuthResult>;
  logout(): Promise<void>;
  refreshSession(): Promise<AuthResult>;
  getCurrentUser(): Promise<User | null>;
  isSessionValid(): boolean;
}

// Mock Auth Provider (for development)
class MockAuthProvider implements AuthProvider {
  name: 'mock' = 'mock';
  private sessionKey = 'primus-mock-session';
  private sessionDuration = 24 * 60 * 60 * 1000; // 24 hours
  
  async login(credentials: AuthCredentials): Promise<AuthResult> {
    // Validate input
    if (!credentials.email || !credentials.password) {
      return {
        success: false,
        error: 'Email and password are required',
        errorCode: 'VALIDATION_ERROR',
      };
    }
    
    if (!this.isValidEmail(credentials.email)) {
      return {
        success: false,
        error: 'Please enter a valid email address',
        errorCode: 'VALIDATION_ERROR',
      };
    }
    
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials),
      });
      
      const data = await response.json();
      
      if (data.success && data.user) {
        // Store session info
        this.setSession({
          userId: data.user.id,
          email: data.user.email,
          expiresAt: new Date(Date.now() + this.sessionDuration),
        });
        
        return {
          success: true,
          user: data.user,
        };
      }
      
      return {
        success: false,
        error: data.error || 'Invalid email or password',
        errorCode: response.status === 401 ? 'INVALID_CREDENTIALS' : 'SERVER_ERROR',
      };
    } catch (error) {
      console.error('Login error:', error);
      return {
        success: false,
        error: 'Unable to connect. Please check your internet connection.',
        errorCode: 'NETWORK_ERROR',
      };
    }
  }
  
  async register(data: RegisterData): Promise<AuthResult> {
    // Validate input
    if (!data.email || !data.password || !data.name) {
      return {
        success: false,
        error: 'All fields are required',
        errorCode: 'VALIDATION_ERROR',
      };
    }
    
    if (!this.isValidEmail(data.email)) {
      return {
        success: false,
        error: 'Please enter a valid email address',
        errorCode: 'VALIDATION_ERROR',
      };
    }
    
    if (data.password.length < 6) {
      return {
        success: false,
        error: 'Password must be at least 6 characters',
        errorCode: 'WEAK_PASSWORD',
      };
    }
    
    if (data.name.trim().length < 2) {
      return {
        success: false,
        error: 'Name must be at least 2 characters',
        errorCode: 'VALIDATION_ERROR',
      };
    }
    
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      
      const result = await response.json();
      
      if (result.success && result.user) {
        this.setSession({
          userId: result.user.id,
          email: result.user.email,
          expiresAt: new Date(Date.now() + this.sessionDuration),
        });
        
        return {
          success: true,
          user: result.user,
        };
      }
      
      return {
        success: false,
        error: result.error || 'Registration failed',
        errorCode: response.status === 409 ? 'EMAIL_ALREADY_EXISTS' : 'SERVER_ERROR',
      };
    } catch (error) {
      console.error('Registration error:', error);
      return {
        success: false,
        error: 'Unable to connect. Please check your internet connection.',
        errorCode: 'NETWORK_ERROR',
      };
    }
  }
  
  async logout(): Promise<void> {
    this.clearSession();
    // In real auth, we'd also invalidate the token on the server
  }
  
  async refreshSession(): Promise<AuthResult> {
    const session = this.getSession();
    if (!session) {
      return {
        success: false,
        error: 'No active session',
        errorCode: 'SESSION_EXPIRED',
      };
    }
    
    // For mock, just extend the session
    this.setSession({
      ...session,
      expiresAt: new Date(Date.now() + this.sessionDuration),
    });
    
    // Fetch current user data
    return this.getCurrentUserResult();
  }
  
  async getCurrentUser(): Promise<User | null> {
    const result = await this.getCurrentUserResult();
    return result.user || null;
  }
  
  private async getCurrentUserResult(): Promise<AuthResult> {
    const session = this.getSession();
    if (!session || !this.isSessionValid()) {
      return {
        success: false,
        error: 'Session expired',
        errorCode: 'SESSION_EXPIRED',
      };
    }
    
    try {
      const response = await fetch('/api/auth/me');
      if (response.ok) {
        const data = await response.json();
        if (data.user) {
          return { success: true, user: data.user };
        }
      }
      return {
        success: false,
        error: 'Failed to get user',
        errorCode: 'UNAUTHORIZED',
      };
    } catch (error) {
      return {
        success: false,
        error: 'Network error',
        errorCode: 'NETWORK_ERROR',
      };
    }
  }
  
  isSessionValid(): boolean {
    const session = this.getSession();
    if (!session) return false;
    return new Date(session.expiresAt) > new Date();
  }
  
  private getSession(): Session | null {
    if (typeof window === 'undefined') return null;
    const stored = localStorage.getItem(this.sessionKey);
    if (!stored) return null;
    try {
      return JSON.parse(stored);
    } catch {
      return null;
    }
  }
  
  private setSession(session: Session): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(this.sessionKey, JSON.stringify(session));
  }
  
  private clearSession(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(this.sessionKey);
  }
  
  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }
}

// Auth Service Factory
class AuthServiceFactory {
  private static instance: AuthProvider | null = null;
  
  static getProvider(): AuthProvider {
    if (!this.instance) {
      // Check which auth provider to use
      const authType = process.env.NEXT_PUBLIC_AUTH_PROVIDER || 'mock';
      
      switch (authType) {
        case 'azure-ad':
          // Will be implemented in Phase 1.4
          console.log('Azure AD auth not yet implemented, using mock');
          this.instance = new MockAuthProvider();
          break;
        case 'mock':
        default:
          this.instance = new MockAuthProvider();
          break;
      }
    }
    return this.instance;
  }
  
  static getProviderName(): string {
    return this.getProvider().name;
  }
}

// Export singleton instance
export const authService = AuthServiceFactory.getProvider();
export const getAuthProviderName = () => AuthServiceFactory.getProviderName();

// Convenience functions
export async function login(credentials: AuthCredentials): Promise<AuthResult> {
  return authService.login(credentials);
}

export async function register(data: RegisterData): Promise<AuthResult> {
  return authService.register(data);
}

export async function logout(): Promise<void> {
  return authService.logout();
}

export function isSessionValid(): boolean {
  return authService.isSessionValid();
}

