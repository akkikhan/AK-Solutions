// Authentication Service Abstraction
// Supports multiple auth providers: Azure AD, Google OAuth, Local, Mock

import { User } from '../types';

export type AuthProvider = 'azure-ad' | 'google' | 'local' | 'mock';

export interface AuthConfig {
  provider: AuthProvider;
  clientId?: string;
  tenantId?: string;
  redirectUri?: string;
  scopes?: string[];
}

export interface AuthResult {
  success: boolean;
  user?: User;
  token?: string;
  refreshToken?: string;
  expiresAt?: Date;
  error?: string;
  provider: AuthProvider;
}

export interface TokenPayload {
  sub: string;
  email: string;
  name: string;
  roles?: string[];
  exp: number;
  iat: number;
}

// Azure AD Configuration
const azureConfig = {
  clientId: process.env.AZURE_AD_CLIENT_ID || '',
  tenantId: process.env.AZURE_AD_TENANT_ID || '',
  clientSecret: process.env.AZURE_AD_CLIENT_SECRET || '',
  redirectUri: process.env.AZURE_AD_REDIRECT_URI || 'http://localhost:3000/api/auth/callback/azure',
  scopes: ['openid', 'profile', 'email', 'User.Read'],
};

// Google OAuth Configuration
const googleConfig = {
  clientId: process.env.GOOGLE_CLIENT_ID || '',
  clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
  redirectUri: process.env.GOOGLE_REDIRECT_URI || 'http://localhost:3000/api/auth/callback/google',
  scopes: ['openid', 'profile', 'email'],
};

// Provider Interface
interface AuthProviderService {
  name: AuthProvider;
  isConfigured(): boolean;
  getAuthUrl(state?: string): string;
  exchangeCode(code: string): Promise<AuthResult>;
  validateToken(token: string): Promise<TokenPayload | null>;
  refreshToken(refreshToken: string): Promise<AuthResult>;
  logout(userId: string): Promise<void>;
}

// Azure AD Provider
class AzureADProvider implements AuthProviderService {
  name: AuthProvider = 'azure-ad';
  
  isConfigured(): boolean {
    return !!(azureConfig.clientId && azureConfig.tenantId && azureConfig.clientSecret);
  }
  
  getAuthUrl(state?: string): string {
    const params = new URLSearchParams({
      client_id: azureConfig.clientId,
      response_type: 'code',
      redirect_uri: azureConfig.redirectUri,
      scope: azureConfig.scopes.join(' '),
      response_mode: 'query',
      state: state || crypto.randomUUID(),
    });
    
    return `https://login.microsoftonline.com/${azureConfig.tenantId}/oauth2/v2.0/authorize?${params}`;
  }
  
  async exchangeCode(code: string): Promise<AuthResult> {
    if (!this.isConfigured()) {
      return { success: false, error: 'Azure AD not configured', provider: this.name };
    }
    
    try {
      const tokenResponse = await fetch(
        `https://login.microsoftonline.com/${azureConfig.tenantId}/oauth2/v2.0/token`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams({
            client_id: azureConfig.clientId,
            client_secret: azureConfig.clientSecret,
            code,
            redirect_uri: azureConfig.redirectUri,
            grant_type: 'authorization_code',
            scope: azureConfig.scopes.join(' '),
          }),
        }
      );
      
      if (!tokenResponse.ok) {
        return { success: false, error: 'Token exchange failed', provider: this.name };
      }
      
      const tokens = await tokenResponse.json();
      
      // Get user info from Microsoft Graph
      const userResponse = await fetch('https://graph.microsoft.com/v1.0/me', {
        headers: { Authorization: `Bearer ${tokens.access_token}` },
      });
      
      if (!userResponse.ok) {
        return { success: false, error: 'Failed to get user info', provider: this.name };
      }
      
      const azureUser = await userResponse.json();
      
      const user: User = {
        id: azureUser.id,
        email: azureUser.mail || azureUser.userPrincipalName,
        name: azureUser.displayName,
        avatar: undefined,
        credits: 1000, // Default credits for new users
        plan: 'free',
        createdAt: new Date(),
        lastLogin: new Date(),
      };
      
      return {
        success: true,
        user,
        token: tokens.access_token,
        refreshToken: tokens.refresh_token,
        expiresAt: new Date(Date.now() + tokens.expires_in * 1000),
        provider: this.name,
      };
    } catch (error) {
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Authentication failed',
        provider: this.name 
      };
    }
  }
  
  async validateToken(token: string): Promise<TokenPayload | null> {
    // In production, would validate with Azure AD
    // For now, decode and check expiry
    try {
      const parts = token.split('.');
      if (parts.length !== 3) return null;
      
      const payload = JSON.parse(Buffer.from(parts[1], 'base64').toString());
      if (payload.exp * 1000 < Date.now()) return null;
      
      return payload as TokenPayload;
    } catch {
      return null;
    }
  }
  
  async refreshToken(refreshToken: string): Promise<AuthResult> {
    if (!this.isConfigured()) {
      return { success: false, error: 'Azure AD not configured', provider: this.name };
    }
    
    try {
      const response = await fetch(
        `https://login.microsoftonline.com/${azureConfig.tenantId}/oauth2/v2.0/token`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams({
            client_id: azureConfig.clientId,
            client_secret: azureConfig.clientSecret,
            refresh_token: refreshToken,
            grant_type: 'refresh_token',
            scope: azureConfig.scopes.join(' '),
          }),
        }
      );
      
      if (!response.ok) {
        return { success: false, error: 'Token refresh failed', provider: this.name };
      }
      
      const tokens = await response.json();
      return {
        success: true,
        token: tokens.access_token,
        refreshToken: tokens.refresh_token,
        expiresAt: new Date(Date.now() + tokens.expires_in * 1000),
        provider: this.name,
      };
    } catch (error) {
      return { success: false, error: 'Token refresh failed', provider: this.name };
    }
  }
  
  async logout(userId: string): Promise<void> {
    // Azure AD logout is handled client-side
    console.log(`User ${userId} logged out from Azure AD`);
  }
}

// Google OAuth Provider
class GoogleOAuthProvider implements AuthProviderService {
  name: AuthProvider = 'google';
  
  isConfigured(): boolean {
    return !!(googleConfig.clientId && googleConfig.clientSecret);
  }
  
  getAuthUrl(state?: string): string {
    const params = new URLSearchParams({
      client_id: googleConfig.clientId,
      redirect_uri: googleConfig.redirectUri,
      response_type: 'code',
      scope: googleConfig.scopes.join(' '),
      access_type: 'offline',
      state: state || crypto.randomUUID(),
    });
    
    return `https://accounts.google.com/o/oauth2/v2/auth?${params}`;
  }
  
  async exchangeCode(code: string): Promise<AuthResult> {
    if (!this.isConfigured()) {
      return { success: false, error: 'Google OAuth not configured', provider: this.name };
    }
    
    try {
      const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          client_id: googleConfig.clientId,
          client_secret: googleConfig.clientSecret,
          code,
          redirect_uri: googleConfig.redirectUri,
          grant_type: 'authorization_code',
        }),
      });
      
      if (!tokenResponse.ok) {
        return { success: false, error: 'Token exchange failed', provider: this.name };
      }
      
      const tokens = await tokenResponse.json();
      
      // Get user info from Google
      const userResponse = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
        headers: { Authorization: `Bearer ${tokens.access_token}` },
      });
      
      if (!userResponse.ok) {
        return { success: false, error: 'Failed to get user info', provider: this.name };
      }
      
      const googleUser = await userResponse.json();
      
      const user: User = {
        id: googleUser.id,
        email: googleUser.email,
        name: googleUser.name,
        avatar: googleUser.picture,
        credits: 1000,
        plan: 'free',
        createdAt: new Date(),
        lastLogin: new Date(),
      };
      
      return {
        success: true,
        user,
        token: tokens.access_token,
        refreshToken: tokens.refresh_token,
        expiresAt: new Date(Date.now() + tokens.expires_in * 1000),
        provider: this.name,
      };
    } catch (error) {
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Authentication failed',
        provider: this.name 
      };
    }
  }
  
  async validateToken(token: string): Promise<TokenPayload | null> {
    try {
      const response = await fetch(`https://www.googleapis.com/oauth2/v3/tokeninfo?access_token=${token}`);
      if (!response.ok) return null;
      
      const data = await response.json();
      return {
        sub: data.sub,
        email: data.email,
        name: data.email.split('@')[0],
        exp: Math.floor(Date.now() / 1000) + parseInt(data.expires_in),
        iat: Math.floor(Date.now() / 1000),
      };
    } catch {
      return null;
    }
  }
  
  async refreshToken(refreshToken: string): Promise<AuthResult> {
    if (!this.isConfigured()) {
      return { success: false, error: 'Google OAuth not configured', provider: this.name };
    }
    
    try {
      const response = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          client_id: googleConfig.clientId,
          client_secret: googleConfig.clientSecret,
          refresh_token: refreshToken,
          grant_type: 'refresh_token',
        }),
      });
      
      if (!response.ok) {
        return { success: false, error: 'Token refresh failed', provider: this.name };
      }
      
      const tokens = await response.json();
      return {
        success: true,
        token: tokens.access_token,
        expiresAt: new Date(Date.now() + tokens.expires_in * 1000),
        provider: this.name,
      };
    } catch (error) {
      return { success: false, error: 'Token refresh failed', provider: this.name };
    }
  }
  
  async logout(userId: string): Promise<void> {
    console.log(`User ${userId} logged out from Google`);
  }
}

// Mock Provider (for development/testing)
class MockAuthProvider implements AuthProviderService {
  name: AuthProvider = 'mock';
  private mockUsers: Map<string, User> = new Map();
  private mockTokens: Map<string, { userId: string; expiresAt: Date }> = new Map();
  
  constructor() {
    // Pre-populate with demo user
    const demoUser: User = {
      id: 'demo-user-id',
      email: 'demo@primussolutions.ai',
      name: 'Demo User',
      avatar: '/images/avatars/demo-user.png',
      credits: 5000,
      plan: 'professional',
      createdAt: new Date(),
      lastLogin: new Date(),
    };
    this.mockUsers.set(demoUser.email, demoUser);
  }
  
  isConfigured(): boolean {
    return true; // Always available
  }
  
  getAuthUrl(state?: string): string {
    return `/login?provider=mock&state=${state || 'mock'}`;
  }
  
  async exchangeCode(code: string): Promise<AuthResult> {
    // For mock, code is the email
    await new Promise(resolve => setTimeout(resolve, 200));
    
    let user = this.mockUsers.get(code);
    
    if (!user) {
      // Create new user
      user = {
        id: `user-${Date.now()}`,
        email: code,
        name: code.split('@')[0],
        credits: 100,
        plan: 'free',
        createdAt: new Date(),
        lastLogin: new Date(),
      };
      this.mockUsers.set(code, user);
    }
    
    const token = `mock-token-${Date.now()}-${Math.random().toString(36).substring(7)}`;
    this.mockTokens.set(token, {
      userId: user.id,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
    });
    
    return {
      success: true,
      user,
      token,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      provider: this.name,
    };
  }
  
  async validateToken(token: string): Promise<TokenPayload | null> {
    const data = this.mockTokens.get(token);
    if (!data || data.expiresAt < new Date()) return null;
    
    const user = Array.from(this.mockUsers.values()).find(u => u.id === data.userId);
    if (!user) return null;
    
    return {
      sub: user.id,
      email: user.email,
      name: user.name,
      exp: Math.floor(data.expiresAt.getTime() / 1000),
      iat: Math.floor(Date.now() / 1000),
    };
  }
  
  async refreshToken(refreshToken: string): Promise<AuthResult> {
    // Mock refresh - just generate new token
    const newToken = `mock-token-${Date.now()}-${Math.random().toString(36).substring(7)}`;
    return {
      success: true,
      token: newToken,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      provider: this.name,
    };
  }
  
  async logout(userId: string): Promise<void> {
    // Remove user's tokens
    for (const [token, data] of this.mockTokens.entries()) {
      if (data.userId === userId) {
        this.mockTokens.delete(token);
      }
    }
  }
  
  // Mock-specific methods for testing
  async mockLogin(email: string, password: string): Promise<AuthResult> {
    await new Promise(resolve => setTimeout(resolve, 200));
    
    // Demo user check
    if (email === 'demo@primussolutions.ai' && password === 'demo123') {
      return this.exchangeCode(email);
    }
    
    // Any email with password "demo123" works in mock mode
    if (password === 'demo123') {
      return this.exchangeCode(email);
    }
    
    return {
      success: false,
      error: 'Invalid credentials',
      provider: this.name,
    };
  }
  
  async mockRegister(email: string, password: string, name: string): Promise<AuthResult> {
    await new Promise(resolve => setTimeout(resolve, 200));
    
    if (this.mockUsers.has(email)) {
      return {
        success: false,
        error: 'User already exists',
        provider: this.name,
      };
    }
    
    const user: User = {
      id: `user-${Date.now()}`,
      email,
      name,
      credits: 100,
      plan: 'free',
      createdAt: new Date(),
      lastLogin: new Date(),
    };
    
    this.mockUsers.set(email, user);
    return this.exchangeCode(email);
  }
}

// Auth Service Router
class AuthServiceRouter {
  private providers: Map<AuthProvider, AuthProviderService> = new Map();
  private defaultProvider: AuthProvider = 'mock';
  
  constructor() {
    // Initialize all providers
    this.providers.set('azure-ad', new AzureADProvider());
    this.providers.set('google', new GoogleOAuthProvider());
    this.providers.set('mock', new MockAuthProvider());
    
    // Determine default provider based on configuration
    const azureProvider = this.providers.get('azure-ad')!;
    const googleProvider = this.providers.get('google')!;
    
    if (azureProvider.isConfigured()) {
      this.defaultProvider = 'azure-ad';
    } else if (googleProvider.isConfigured()) {
      this.defaultProvider = 'google';
    } else {
      this.defaultProvider = 'mock';
    }
    
    console.log(`Auth service initialized with default provider: ${this.defaultProvider}`);
  }
  
  getProvider(name?: AuthProvider): AuthProviderService {
    return this.providers.get(name || this.defaultProvider) || this.providers.get('mock')!;
  }
  
  getDefaultProvider(): AuthProvider {
    return this.defaultProvider;
  }
  
  getConfiguredProviders(): AuthProvider[] {
    return Array.from(this.providers.entries())
      .filter(([, provider]) => provider.isConfigured())
      .map(([name]) => name);
  }
  
  getAuthUrl(provider?: AuthProvider, state?: string): string {
    return this.getProvider(provider).getAuthUrl(state);
  }
  
  async exchangeCode(code: string, provider?: AuthProvider): Promise<AuthResult> {
    return this.getProvider(provider).exchangeCode(code);
  }
  
  async validateToken(token: string, provider?: AuthProvider): Promise<TokenPayload | null> {
    return this.getProvider(provider).validateToken(token);
  }
  
  async refreshToken(refreshToken: string, provider?: AuthProvider): Promise<AuthResult> {
    return this.getProvider(provider).refreshToken(refreshToken);
  }
  
  async logout(userId: string, provider?: AuthProvider): Promise<void> {
    return this.getProvider(provider).logout(userId);
  }
  
  // Convenience method for mock login
  async login(email: string, password: string): Promise<AuthResult> {
    const mockProvider = this.providers.get('mock') as MockAuthProvider;
    return mockProvider.mockLogin(email, password);
  }
  
  // Convenience method for mock register
  async register(email: string, password: string, name: string): Promise<AuthResult> {
    const mockProvider = this.providers.get('mock') as MockAuthProvider;
    return mockProvider.mockRegister(email, password, name);
  }
  
  // Get current user from token (for API routes)
  async getCurrentUser(token: string, provider?: AuthProvider): Promise<User | null> {
    const payload = await this.validateToken(token, provider);
    if (!payload) return null;
    
    // In production, would fetch full user from database
    return {
      id: payload.sub,
      email: payload.email,
      name: payload.name,
      credits: 0, // Would be fetched from DB
      plan: 'free',
      createdAt: new Date(),
      lastLogin: new Date(),
    };
  }
  
  // Update user credits
  async updateCredits(userId: string, amount: number): Promise<boolean> {
    // In production, would update in database
    console.log(`Updating credits for user ${userId} by ${amount}`);
    return true;
  }
}

// Export singleton instance
export const authService = new AuthServiceRouter();

// Convenience exports
export function getAuthUrl(provider?: AuthProvider, state?: string): string {
  return authService.getAuthUrl(provider, state);
}

export async function login(email: string, password: string): Promise<AuthResult> {
  return authService.login(email, password);
}

export async function register(email: string, password: string, name: string): Promise<AuthResult> {
  return authService.register(email, password, name);
}

export async function validateToken(token: string): Promise<TokenPayload | null> {
  return authService.validateToken(token);
}

export async function getCurrentUser(token: string): Promise<User | null> {
  return authService.getCurrentUser(token);
}

export function getConfiguredProviders(): AuthProvider[] {
  return authService.getConfiguredProviders();
}
