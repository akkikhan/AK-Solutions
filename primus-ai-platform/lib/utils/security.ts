// Security Utilities
// Provides security-related functions for the application

import crypto from 'crypto';

// Password hashing (for local auth)
export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex');
  return `${salt}:${hash}`;
}

export async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  const [salt, hash] = storedHash.split(':');
  if (!salt || !hash) return false;
  
  const verifyHash = crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex');
  return crypto.timingSafeEqual(Buffer.from(hash), Buffer.from(verifyHash));
}

// Generate secure random tokens
export function generateSecureToken(length: number = 32): string {
  return crypto.randomBytes(length).toString('hex');
}

export function generateApiKey(): string {
  const prefix = process.env.NODE_ENV === 'production' ? 'pk_live_' : 'pk_test_';
  return `${prefix}${crypto.randomBytes(24).toString('hex')}`;
}

// CSRF token generation and validation
export function generateCsrfToken(): string {
  return crypto.randomBytes(32).toString('base64url');
}

export function validateCsrfToken(token: string, storedToken: string): boolean {
  if (!token || !storedToken) return false;
  
  try {
    return crypto.timingSafeEqual(
      Buffer.from(token),
      Buffer.from(storedToken)
    );
  } catch {
    return false;
  }
}

// Content Security Policy header
export function getCSPHeader(): string {
  const directives = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' 'unsafe-eval'", // Needed for Next.js
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: https: blob:",
    "font-src 'self' data:",
    "connect-src 'self' https://api.openai.com https://api.anthropic.com https://generativelanguage.googleapis.com http://localhost:*",
    "media-src 'self' blob:",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ];
  
  return directives.join('; ');
}

// Security headers
export function getSecurityHeaders(): Record<string, string> {
  return {
    'Content-Security-Policy': getCSPHeader(),
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'X-XSS-Protection': '1; mode=block',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
    'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  };
}

// IP address utilities
export function getClientIP(request: Request): string {
  const forwardedFor = request.headers.get('x-forwarded-for');
  if (forwardedFor) {
    return forwardedFor.split(',')[0].trim();
  }
  
  const realIP = request.headers.get('x-real-ip');
  if (realIP) {
    return realIP;
  }
  
  return 'unknown';
}

export function isPrivateIP(ip: string): boolean {
  const privateRanges = [
    /^10\./,
    /^172\.(1[6-9]|2[0-9]|3[0-1])\./,
    /^192\.168\./,
    /^127\./,
    /^::1$/,
    /^fc00:/,
    /^fe80:/,
  ];
  
  return privateRanges.some(range => range.test(ip));
}

// Request signing for webhooks
export function signWebhookPayload(payload: string, secret: string): string {
  const timestamp = Math.floor(Date.now() / 1000);
  const signaturePayload = `${timestamp}.${payload}`;
  const signature = crypto
    .createHmac('sha256', secret)
    .update(signaturePayload)
    .digest('hex');
  
  return `t=${timestamp},v1=${signature}`;
}

export function verifyWebhookSignature(
  payload: string,
  signatureHeader: string,
  secret: string,
  tolerance: number = 300 // 5 minutes
): boolean {
  const parts = signatureHeader.split(',');
  const timestamp = parseInt(parts.find(p => p.startsWith('t='))?.slice(2) || '0');
  const signature = parts.find(p => p.startsWith('v1='))?.slice(3);
  
  if (!timestamp || !signature) return false;
  
  // Check timestamp tolerance
  const now = Math.floor(Date.now() / 1000);
  if (Math.abs(now - timestamp) > tolerance) {
    return false;
  }
  
  // Verify signature
  const expectedPayload = `${timestamp}.${payload}`;
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(expectedPayload)
    .digest('hex');
  
  try {
    return crypto.timingSafeEqual(
      Buffer.from(signature),
      Buffer.from(expectedSignature)
    );
  } catch {
    return false;
  }
}

// Encryption utilities
const ALGORITHM = 'aes-256-gcm';

export function encrypt(text: string, secretKey?: string): string {
  const key = secretKey || process.env.ENCRYPTION_KEY;
  if (!key) throw new Error('Encryption key not configured');
  
  const keyBuffer = crypto.scryptSync(key, 'salt', 32);
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(ALGORITHM, keyBuffer, iv);
  
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  
  const authTag = cipher.getAuthTag();
  
  return `${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted}`;
}

export function decrypt(encryptedData: string, secretKey?: string): string {
  const key = secretKey || process.env.ENCRYPTION_KEY;
  if (!key) throw new Error('Encryption key not configured');
  
  const [ivHex, authTagHex, encrypted] = encryptedData.split(':');
  if (!ivHex || !authTagHex || !encrypted) {
    throw new Error('Invalid encrypted data format');
  }
  
  const keyBuffer = crypto.scryptSync(key, 'salt', 32);
  const iv = Buffer.from(ivHex, 'hex');
  const authTag = Buffer.from(authTagHex, 'hex');
  
  const decipher = crypto.createDecipheriv(ALGORITHM, keyBuffer, iv);
  decipher.setAuthTag(authTag);
  
  let decrypted = decipher.update(encrypted, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  
  return decrypted;
}

// Mask sensitive data for logging
export function maskSensitiveData(data: any): any {
  if (!data) return data;
  
  const sensitiveFields = [
    'password', 'token', 'apiKey', 'api_key', 'secret', 'authorization',
    'credit_card', 'ssn', 'social_security', 'accessToken', 'refreshToken',
  ];
  
  function mask(obj: any): any {
    if (typeof obj !== 'object' || obj === null) {
      return obj;
    }
    
    if (Array.isArray(obj)) {
      return obj.map(mask);
    }
    
    const masked: Record<string, any> = {};
    for (const [key, value] of Object.entries(obj)) {
      const lowerKey = key.toLowerCase();
      if (sensitiveFields.some(f => lowerKey.includes(f))) {
        masked[key] = '***REDACTED***';
      } else if (typeof value === 'object') {
        masked[key] = mask(value);
      } else {
        masked[key] = value;
      }
    }
    return masked;
  }
  
  return mask(data);
}

// Check for common attack patterns
export function detectAttackPatterns(input: string): {
  detected: boolean;
  patterns: string[];
} {
  const patterns: string[] = [];
  
  // SQL Injection
  if (/('|")\s*(OR|AND)\s+.*=.*/i.test(input) ||
      /;\s*(DROP|DELETE|UPDATE|INSERT|SELECT)/i.test(input) ||
      /UNION\s+SELECT/i.test(input)) {
    patterns.push('sql_injection');
  }
  
  // XSS
  if (/<script\b[^>]*>/i.test(input) ||
      /javascript:/i.test(input) ||
      /on\w+\s*=/i.test(input)) {
    patterns.push('xss');
  }
  
  // Command Injection
  if (/[;&|`$]/.test(input) && /\b(rm|cat|ls|wget|curl|nc|bash|sh)\b/i.test(input)) {
    patterns.push('command_injection');
  }
  
  // Path Traversal
  if (/\.\.[\/\\]/.test(input)) {
    patterns.push('path_traversal');
  }
  
  // LDAP Injection
  if (/[()\\*]/.test(input) && /\|/.test(input)) {
    patterns.push('ldap_injection');
  }
  
  return {
    detected: patterns.length > 0,
    patterns,
  };
}








