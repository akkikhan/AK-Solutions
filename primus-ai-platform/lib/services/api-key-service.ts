// API Key Service
// Manages API keys for programmatic access

import crypto from 'crypto';

export interface ApiKey {
  id: string;
  userId: string;
  teamId?: string;
  name: string;
  keyPrefix: string;  // First 8 chars shown to user
  keyHash: string;    // Full key hash for verification
  scopes: string[];   // Allowed actions
  rateLimit?: number; // Custom rate limit
  expiresAt?: Date;
  lastUsedAt?: Date;
  usageCount: number;
  createdAt: Date;
  status: 'active' | 'revoked' | 'expired';
}

export interface CreateApiKeyParams {
  userId: string;
  teamId?: string;
  name: string;
  scopes?: string[];
  expiresIn?: number; // Days until expiration
  rateLimit?: number;
}

export interface ApiKeyValidation {
  valid: boolean;
  apiKey?: ApiKey;
  error?: string;
}

// Available scopes
export const API_SCOPES = {
  'read': 'Read access to resources',
  'write': 'Write access to resources',
  'generate:text': 'Text generation',
  'generate:image': 'Image generation',
  'generate:voice': 'Voice generation',
  'generate:all': 'All generation capabilities',
  'files:read': 'Read files',
  'files:write': 'Upload and manage files',
  'teams:read': 'Read team information',
  'teams:manage': 'Manage team members',
  'admin': 'Full administrative access',
};

// In-memory store for development
class MemoryApiKeyStore {
  private keys: Map<string, ApiKey> = new Map();

  async create(key: ApiKey): Promise<ApiKey> {
    this.keys.set(key.id, key);
    return key;
  }

  async findById(id: string): Promise<ApiKey | null> {
    return this.keys.get(id) || null;
  }

  async findByHash(keyHash: string): Promise<ApiKey | null> {
    return Array.from(this.keys.values()).find(k => k.keyHash === keyHash) || null;
  }

  async findByUser(userId: string): Promise<ApiKey[]> {
    return Array.from(this.keys.values())
      .filter(k => k.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async update(id: string, updates: Partial<ApiKey>): Promise<ApiKey | null> {
    const key = this.keys.get(id);
    if (!key) return null;
    
    const updated = { ...key, ...updates };
    this.keys.set(id, updated);
    return updated;
  }

  async delete(id: string): Promise<boolean> {
    return this.keys.delete(id);
  }
}

// API Key Service
class ApiKeyService {
  private store: MemoryApiKeyStore;

  constructor() {
    this.store = new MemoryApiKeyStore();
  }

  // Generate a new API key
  async createKey(params: CreateApiKeyParams): Promise<{ apiKey: ApiKey; rawKey: string }> {
    // Generate random key: pk_live_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
    const prefix = process.env.NODE_ENV === 'production' ? 'pk_live_' : 'pk_test_';
    const randomPart = crypto.randomBytes(24).toString('hex');
    const rawKey = `${prefix}${randomPart}`;
    
    // Hash the key for storage
    const keyHash = crypto.createHash('sha256').update(rawKey).digest('hex');
    
    const apiKey: ApiKey = {
      id: `key_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`,
      userId: params.userId,
      teamId: params.teamId,
      name: params.name,
      keyPrefix: rawKey.substring(0, 12), // Show first 12 chars
      keyHash,
      scopes: params.scopes || ['generate:all', 'files:read'],
      rateLimit: params.rateLimit,
      expiresAt: params.expiresIn 
        ? new Date(Date.now() + params.expiresIn * 24 * 60 * 60 * 1000)
        : undefined,
      usageCount: 0,
      createdAt: new Date(),
      status: 'active',
    };
    
    await this.store.create(apiKey);
    
    return { apiKey, rawKey };
  }

  // Validate an API key
  async validateKey(rawKey: string): Promise<ApiKeyValidation> {
    if (!rawKey || !rawKey.startsWith('pk_')) {
      return { valid: false, error: 'Invalid API key format' };
    }
    
    const keyHash = crypto.createHash('sha256').update(rawKey).digest('hex');
    const apiKey = await this.store.findByHash(keyHash);
    
    if (!apiKey) {
      return { valid: false, error: 'API key not found' };
    }
    
    if (apiKey.status === 'revoked') {
      return { valid: false, error: 'API key has been revoked' };
    }
    
    if (apiKey.expiresAt && apiKey.expiresAt < new Date()) {
      await this.store.update(apiKey.id, { status: 'expired' });
      return { valid: false, error: 'API key has expired' };
    }
    
    // Update last used
    await this.store.update(apiKey.id, {
      lastUsedAt: new Date(),
      usageCount: apiKey.usageCount + 1,
    });
    
    return { valid: true, apiKey };
  }

  // Check if key has required scope
  hasScope(apiKey: ApiKey, requiredScope: string): boolean {
    if (apiKey.scopes.includes('admin')) return true;
    if (apiKey.scopes.includes(requiredScope)) return true;
    
    // Check wildcard scopes
    const [category, action] = requiredScope.split(':');
    if (apiKey.scopes.includes(`${category}:all`)) return true;
    
    return false;
  }

  // List user's API keys
  async listKeys(userId: string): Promise<ApiKey[]> {
    return this.store.findByUser(userId);
  }

  // Get a specific key
  async getKey(keyId: string): Promise<ApiKey | null> {
    return this.store.findById(keyId);
  }

  // Revoke an API key
  async revokeKey(keyId: string, userId: string): Promise<boolean> {
    const key = await this.store.findById(keyId);
    if (!key || key.userId !== userId) return false;
    
    await this.store.update(keyId, { status: 'revoked' });
    return true;
  }

  // Update key name or scopes
  async updateKey(keyId: string, userId: string, updates: { name?: string; scopes?: string[] }): Promise<ApiKey | null> {
    const key = await this.store.findById(keyId);
    if (!key || key.userId !== userId) return null;
    
    return this.store.update(keyId, updates);
  }

  // Delete an API key
  async deleteKey(keyId: string, userId: string): Promise<boolean> {
    const key = await this.store.findById(keyId);
    if (!key || key.userId !== userId) return false;
    
    return this.store.delete(keyId);
  }
}

// Export singleton
export const apiKeyService = new ApiKeyService();

// Helper to extract API key from request
export function extractApiKey(request: Request): string | null {
  // Check Authorization header
  const authHeader = request.headers.get('authorization');
  if (authHeader?.startsWith('Bearer pk_')) {
    return authHeader.substring(7);
  }
  
  // Check X-API-Key header
  const apiKeyHeader = request.headers.get('x-api-key');
  if (apiKeyHeader?.startsWith('pk_')) {
    return apiKeyHeader;
  }
  
  // Check query parameter (not recommended but supported)
  const url = new URL(request.url);
  const queryKey = url.searchParams.get('api_key');
  if (queryKey?.startsWith('pk_')) {
    return queryKey;
  }
  
  return null;
}

// Middleware helper
export async function withApiKey(request: Request): Promise<{
  authenticated: boolean;
  apiKey?: ApiKey;
  userId?: string;
  error?: string;
}> {
  const rawKey = extractApiKey(request);
  
  if (!rawKey) {
    return { authenticated: false, error: 'No API key provided' };
  }
  
  const validation = await apiKeyService.validateKey(rawKey);
  
  if (!validation.valid) {
    return { authenticated: false, error: validation.error };
  }
  
  return {
    authenticated: true,
    apiKey: validation.apiKey,
    userId: validation.apiKey!.userId,
  };
}








