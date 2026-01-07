// Input Validation Utilities
// Provides comprehensive input validation and sanitization

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  sanitized?: any;
}

// Email validation
export function validateEmail(email: string): ValidationResult {
  const errors: string[] = [];
  
  if (!email || typeof email !== 'string') {
    return { valid: false, errors: ['Email is required'] };
  }
  
  const sanitized = email.trim().toLowerCase();
  
  if (sanitized.length > 254) {
    errors.push('Email is too long');
  }
  
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(sanitized)) {
    errors.push('Invalid email format');
  }
  
  // Check for common injection patterns
  if (/[<>'";&|]/.test(sanitized)) {
    errors.push('Email contains invalid characters');
  }
  
  return {
    valid: errors.length === 0,
    errors,
    sanitized,
  };
}

// Password validation
export function validatePassword(password: string, options?: {
  minLength?: number;
  requireUppercase?: boolean;
  requireLowercase?: boolean;
  requireNumbers?: boolean;
  requireSpecial?: boolean;
}): ValidationResult {
  const errors: string[] = [];
  const opts = {
    minLength: 8,
    requireUppercase: true,
    requireLowercase: true,
    requireNumbers: true,
    requireSpecial: false,
    ...options,
  };
  
  if (!password || typeof password !== 'string') {
    return { valid: false, errors: ['Password is required'] };
  }
  
  if (password.length < opts.minLength) {
    errors.push(`Password must be at least ${opts.minLength} characters`);
  }
  
  if (password.length > 128) {
    errors.push('Password is too long');
  }
  
  if (opts.requireUppercase && !/[A-Z]/.test(password)) {
    errors.push('Password must contain an uppercase letter');
  }
  
  if (opts.requireLowercase && !/[a-z]/.test(password)) {
    errors.push('Password must contain a lowercase letter');
  }
  
  if (opts.requireNumbers && !/[0-9]/.test(password)) {
    errors.push('Password must contain a number');
  }
  
  if (opts.requireSpecial && !/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    errors.push('Password must contain a special character');
  }
  
  // Check for common weak passwords
  const weakPasswords = ['password', '12345678', 'qwerty123', 'admin123'];
  if (weakPasswords.includes(password.toLowerCase())) {
    errors.push('Password is too common');
  }
  
  return { valid: errors.length === 0, errors };
}

// Username/name validation
export function validateName(name: string, options?: {
  minLength?: number;
  maxLength?: number;
  allowSpaces?: boolean;
}): ValidationResult {
  const errors: string[] = [];
  const opts = {
    minLength: 2,
    maxLength: 100,
    allowSpaces: true,
    ...options,
  };
  
  if (!name || typeof name !== 'string') {
    return { valid: false, errors: ['Name is required'] };
  }
  
  const sanitized = name.trim();
  
  if (sanitized.length < opts.minLength) {
    errors.push(`Name must be at least ${opts.minLength} characters`);
  }
  
  if (sanitized.length > opts.maxLength) {
    errors.push(`Name must be less than ${opts.maxLength} characters`);
  }
  
  // Only allow letters, numbers, spaces (if allowed), hyphens, and apostrophes
  const pattern = opts.allowSpaces 
    ? /^[a-zA-Z0-9\s\-']+$/
    : /^[a-zA-Z0-9\-']+$/;
    
  if (!pattern.test(sanitized)) {
    errors.push('Name contains invalid characters');
  }
  
  // Check for script injection
  if (/<script|javascript:|on\w+=/i.test(sanitized)) {
    errors.push('Name contains potentially harmful content');
  }
  
  return {
    valid: errors.length === 0,
    errors,
    sanitized,
  };
}

// URL validation
export function validateUrl(url: string, options?: {
  requireHttps?: boolean;
  allowedDomains?: string[];
}): ValidationResult {
  const errors: string[] = [];
  const opts = {
    requireHttps: false,
    ...options,
  };
  
  if (!url || typeof url !== 'string') {
    return { valid: false, errors: ['URL is required'] };
  }
  
  const sanitized = url.trim();
  
  try {
    const parsed = new URL(sanitized);
    
    if (opts.requireHttps && parsed.protocol !== 'https:') {
      errors.push('URL must use HTTPS');
    }
    
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      errors.push('Invalid URL protocol');
    }
    
    if (opts.allowedDomains && opts.allowedDomains.length > 0) {
      const isAllowed = opts.allowedDomains.some(domain => 
        parsed.hostname === domain || parsed.hostname.endsWith(`.${domain}`)
      );
      if (!isAllowed) {
        errors.push('URL domain is not allowed');
      }
    }
  } catch {
    errors.push('Invalid URL format');
  }
  
  return {
    valid: errors.length === 0,
    errors,
    sanitized,
  };
}

// Prompt validation (for AI inputs)
export function validatePrompt(prompt: string, options?: {
  maxLength?: number;
  minLength?: number;
}): ValidationResult {
  const errors: string[] = [];
  const opts = {
    maxLength: 10000,
    minLength: 1,
    ...options,
  };
  
  if (!prompt || typeof prompt !== 'string') {
    return { valid: false, errors: ['Prompt is required'] };
  }
  
  const sanitized = prompt.trim();
  
  if (sanitized.length < opts.minLength) {
    errors.push(`Prompt must be at least ${opts.minLength} characters`);
  }
  
  if (sanitized.length > opts.maxLength) {
    errors.push(`Prompt must be less than ${opts.maxLength} characters`);
  }
  
  // Basic content moderation (would use AI in production)
  const blockedPatterns = [
    /\b(hack|exploit|inject|sql injection)\b/i,
  ];
  
  for (const pattern of blockedPatterns) {
    if (pattern.test(sanitized)) {
      errors.push('Prompt contains potentially harmful content');
      break;
    }
  }
  
  return {
    valid: errors.length === 0,
    errors,
    sanitized,
  };
}

// File validation
export function validateFile(file: {
  name: string;
  size: number;
  type: string;
}, options?: {
  maxSize?: number;  // bytes
  allowedTypes?: string[];
  allowedExtensions?: string[];
}): ValidationResult {
  const errors: string[] = [];
  const opts = {
    maxSize: 10 * 1024 * 1024, // 10MB
    allowedTypes: ['image/png', 'image/jpeg', 'image/gif', 'image/webp', 'application/pdf'],
    allowedExtensions: ['.png', '.jpg', '.jpeg', '.gif', '.webp', '.pdf'],
    ...options,
  };
  
  if (!file || !file.name) {
    return { valid: false, errors: ['File is required'] };
  }
  
  if (file.size > opts.maxSize) {
    errors.push(`File size exceeds ${Math.round(opts.maxSize / 1024 / 1024)}MB limit`);
  }
  
  if (opts.allowedTypes && !opts.allowedTypes.includes(file.type)) {
    errors.push('File type not allowed');
  }
  
  const ext = '.' + file.name.split('.').pop()?.toLowerCase();
  if (opts.allowedExtensions && !opts.allowedExtensions.includes(ext)) {
    errors.push('File extension not allowed');
  }
  
  // Check for suspicious filenames
  if (/[<>:"/\\|?*\x00-\x1f]/.test(file.name)) {
    errors.push('Filename contains invalid characters');
  }
  
  return { valid: errors.length === 0, errors };
}

// UUID validation
export function validateUUID(uuid: string): ValidationResult {
  if (!uuid || typeof uuid !== 'string') {
    return { valid: false, errors: ['UUID is required'] };
  }
  
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  
  if (!uuidRegex.test(uuid)) {
    return { valid: false, errors: ['Invalid UUID format'] };
  }
  
  return { valid: true, errors: [], sanitized: uuid.toLowerCase() };
}

// Sanitize HTML content
export function sanitizeHtml(html: string): string {
  if (!html || typeof html !== 'string') return '';
  
  // Remove script tags and event handlers
  let sanitized = html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/on\w+\s*=\s*["'][^"']*["']/gi, '')
    .replace(/on\w+\s*=\s*\S+/gi, '')
    .replace(/javascript:/gi, '')
    .replace(/data:/gi, '');
  
  // Remove dangerous tags
  const dangerousTags = ['iframe', 'object', 'embed', 'form', 'input', 'button'];
  for (const tag of dangerousTags) {
    const regex = new RegExp(`<${tag}\\b[^>]*>.*?</${tag}>`, 'gi');
    sanitized = sanitized.replace(regex, '');
    sanitized = sanitized.replace(new RegExp(`<${tag}\\b[^>]*>`, 'gi'), '');
  }
  
  return sanitized;
}

// Sanitize object keys and values
export function sanitizeObject<T extends Record<string, any>>(
  obj: T,
  options?: {
    maxDepth?: number;
    maxKeyLength?: number;
    maxValueLength?: number;
  }
): T {
  const opts = {
    maxDepth: 10,
    maxKeyLength: 100,
    maxValueLength: 10000,
    ...options,
  };
  
  function sanitize(value: any, depth: number): any {
    if (depth > opts.maxDepth) return null;
    
    if (value === null || value === undefined) return value;
    
    if (typeof value === 'string') {
      return value.slice(0, opts.maxValueLength);
    }
    
    if (typeof value === 'number' || typeof value === 'boolean') {
      return value;
    }
    
    if (Array.isArray(value)) {
      return value.map(item => sanitize(item, depth + 1));
    }
    
    if (typeof value === 'object') {
      const result: Record<string, any> = {};
      for (const [key, val] of Object.entries(value)) {
        const sanitizedKey = key.slice(0, opts.maxKeyLength);
        result[sanitizedKey] = sanitize(val, depth + 1);
      }
      return result;
    }
    
    return null;
  }
  
  return sanitize(obj, 0) as T;
}








