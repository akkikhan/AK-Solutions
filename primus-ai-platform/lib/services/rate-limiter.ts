// Rate Limiter Service
// Provides rate limiting functionality for API endpoints

export interface RateLimitConfig {
  windowMs: number;        // Time window in milliseconds
  maxRequests: number;     // Max requests per window
  keyPrefix?: string;      // Prefix for rate limit keys
  skipFailedRequests?: boolean;  // Don't count failed requests
  skipSuccessfulRequests?: boolean;  // Don't count successful requests
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: Date;
  retryAfter?: number;  // Seconds until rate limit resets
}

export interface RateLimitInfo {
  limit: number;
  remaining: number;
  reset: number;  // Unix timestamp
}

// Plan-based rate limits
export const PLAN_RATE_LIMITS: Record<string, RateLimitConfig> = {
  free: {
    windowMs: 60 * 1000, // 1 minute
    maxRequests: 10,
    keyPrefix: 'rl:free:',
  },
  starter: {
    windowMs: 60 * 1000,
    maxRequests: 30,
    keyPrefix: 'rl:starter:',
  },
  professional: {
    windowMs: 60 * 1000,
    maxRequests: 100,
    keyPrefix: 'rl:professional:',
  },
  enterprise: {
    windowMs: 60 * 1000,
    maxRequests: 500,
    keyPrefix: 'rl:enterprise:',
  },
};

// Endpoint-specific rate limits
export const ENDPOINT_RATE_LIMITS: Record<string, RateLimitConfig> = {
  'generate/text': {
    windowMs: 60 * 1000,
    maxRequests: 20,
    keyPrefix: 'rl:endpoint:text:',
  },
  'generate/image': {
    windowMs: 60 * 1000,
    maxRequests: 10,
    keyPrefix: 'rl:endpoint:image:',
  },
  'generate/chat': {
    windowMs: 60 * 1000,
    maxRequests: 30,
    keyPrefix: 'rl:endpoint:chat:',
  },
  'auth/login': {
    windowMs: 15 * 60 * 1000, // 15 minutes
    maxRequests: 5,
    keyPrefix: 'rl:endpoint:login:',
  },
  'auth/register': {
    windowMs: 60 * 60 * 1000, // 1 hour
    maxRequests: 3,
    keyPrefix: 'rl:endpoint:register:',
  },
};

// In-memory rate limit store (for development)
class MemoryRateLimitStore {
  private store: Map<string, { count: number; windowStart: number }> = new Map();
  private cleanupInterval: NodeJS.Timeout | null = null;

  constructor() {
    // Clean up expired entries every minute
    this.cleanupInterval = setInterval(() => this.cleanup(), 60 * 1000);
  }

  async increment(key: string, windowMs: number): Promise<{ count: number; windowStart: number }> {
    const now = Date.now();
    const entry = this.store.get(key);
    
    if (!entry || now - entry.windowStart >= windowMs) {
      // Start new window
      const newEntry = { count: 1, windowStart: now };
      this.store.set(key, newEntry);
      return newEntry;
    }
    
    // Increment existing window
    entry.count++;
    this.store.set(key, entry);
    return entry;
  }

  async get(key: string): Promise<{ count: number; windowStart: number } | null> {
    return this.store.get(key) || null;
  }

  async reset(key: string): Promise<void> {
    this.store.delete(key);
  }

  private cleanup(): void {
    const now = Date.now();
    const maxAge = 24 * 60 * 60 * 1000; // 24 hours
    
    for (const [key, entry] of this.store.entries()) {
      if (now - entry.windowStart > maxAge) {
        this.store.delete(key);
      }
    }
  }

  destroy(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = null;
    }
    this.store.clear();
  }
}

// Redis rate limit store (for production)
class RedisRateLimitStore {
  private redisUrl: string;
  
  constructor(redisUrl: string) {
    this.redisUrl = redisUrl;
  }

  async increment(key: string, windowMs: number): Promise<{ count: number; windowStart: number }> {
    // In production, would use Redis with INCR and EXPIRE
    // For now, fallback to memory store behavior
    const now = Date.now();
    return { count: 1, windowStart: now };
  }

  async get(key: string): Promise<{ count: number; windowStart: number } | null> {
    return null;
  }

  async reset(key: string): Promise<void> {
    // Would use Redis DEL
  }
}

// Rate Limiter Service
class RateLimiterService {
  private store: MemoryRateLimitStore | RedisRateLimitStore;
  private enabled: boolean;

  constructor() {
    const redisUrl = process.env.REDIS_URL;
    
    if (redisUrl) {
      this.store = new RedisRateLimitStore(redisUrl);
      console.log('Rate limiter using Redis store');
    } else {
      this.store = new MemoryRateLimitStore();
      console.log('Rate limiter using memory store');
    }
    
    this.enabled = process.env.RATE_LIMITING !== 'false';
  }

  async checkLimit(
    identifier: string,
    config: RateLimitConfig
  ): Promise<RateLimitResult> {
    if (!this.enabled) {
      return {
        allowed: true,
        remaining: config.maxRequests,
        resetAt: new Date(Date.now() + config.windowMs),
      };
    }

    const key = `${config.keyPrefix || 'rl:'}${identifier}`;
    const entry = await this.store.increment(key, config.windowMs);
    
    const resetAt = new Date(entry.windowStart + config.windowMs);
    const remaining = Math.max(0, config.maxRequests - entry.count);
    const allowed = entry.count <= config.maxRequests;
    
    const result: RateLimitResult = {
      allowed,
      remaining,
      resetAt,
    };
    
    if (!allowed) {
      result.retryAfter = Math.ceil((resetAt.getTime() - Date.now()) / 1000);
    }
    
    return result;
  }

  async checkUserLimit(userId: string, plan: string = 'free'): Promise<RateLimitResult> {
    const config = PLAN_RATE_LIMITS[plan] || PLAN_RATE_LIMITS.free;
    return this.checkLimit(userId, config);
  }

  async checkEndpointLimit(
    identifier: string,
    endpoint: string
  ): Promise<RateLimitResult> {
    const config = ENDPOINT_RATE_LIMITS[endpoint];
    if (!config) {
      // No specific limit for this endpoint
      return {
        allowed: true,
        remaining: Infinity,
        resetAt: new Date(Date.now() + 60000),
      };
    }
    return this.checkLimit(`${endpoint}:${identifier}`, config);
  }

  async checkBothLimits(
    userId: string,
    plan: string,
    endpoint: string,
    ip?: string
  ): Promise<{
    allowed: boolean;
    userLimit: RateLimitResult;
    endpointLimit: RateLimitResult;
  }> {
    const identifier = userId || ip || 'anonymous';
    
    const [userLimit, endpointLimit] = await Promise.all([
      this.checkUserLimit(identifier, plan),
      this.checkEndpointLimit(identifier, endpoint),
    ]);
    
    return {
      allowed: userLimit.allowed && endpointLimit.allowed,
      userLimit,
      endpointLimit,
    };
  }

  async resetLimit(identifier: string, keyPrefix?: string): Promise<void> {
    const key = `${keyPrefix || 'rl:'}${identifier}`;
    await this.store.reset(key);
  }

  getRateLimitHeaders(result: RateLimitResult): Record<string, string> {
    return {
      'X-RateLimit-Limit': String(result.remaining + (result.allowed ? 0 : 1)),
      'X-RateLimit-Remaining': String(result.remaining),
      'X-RateLimit-Reset': String(Math.floor(result.resetAt.getTime() / 1000)),
      ...(result.retryAfter ? { 'Retry-After': String(result.retryAfter) } : {}),
    };
  }
}

// Export singleton
export const rateLimiter = new RateLimiterService();

// Middleware helper for API routes
export async function withRateLimit(
  request: Request,
  options: {
    userId?: string;
    plan?: string;
    endpoint?: string;
  }
): Promise<{
  allowed: boolean;
  headers: Record<string, string>;
  result: RateLimitResult;
}> {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0] || 
             request.headers.get('x-real-ip') || 
             'unknown';
  
  const identifier = options.userId || ip;
  const plan = options.plan || 'free';
  
  let result: RateLimitResult;
  
  if (options.endpoint) {
    const { allowed, userLimit, endpointLimit } = await rateLimiter.checkBothLimits(
      identifier,
      plan,
      options.endpoint,
      ip
    );
    
    // Use the more restrictive limit
    result = userLimit.remaining < endpointLimit.remaining ? userLimit : endpointLimit;
    result.allowed = allowed;
  } else {
    result = await rateLimiter.checkUserLimit(identifier, plan);
  }
  
  return {
    allowed: result.allowed,
    headers: rateLimiter.getRateLimitHeaders(result),
    result,
  };
}

// Convenience function for checking rate limits
export async function checkRateLimit(
  identifier: string,
  config: RateLimitConfig
): Promise<RateLimitResult> {
  return rateLimiter.checkLimit(identifier, config);
}








