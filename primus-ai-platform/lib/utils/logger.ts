// Logging Utility
// Provides structured logging for the application

import { maskSensitiveData } from './security';

export type LogLevel = 'debug' | 'info' | 'warn' | 'error' | 'fatal';

export interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  context?: string;
  data?: any;
  error?: {
    name: string;
    message: string;
    stack?: string;
  };
  requestId?: string;
  userId?: string;
  duration?: number;
}

// Log level priorities
const LOG_LEVELS: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
  fatal: 4,
};

// Get minimum log level from environment
function getMinLevel(): LogLevel {
  const envLevel = process.env.LOG_LEVEL?.toLowerCase() as LogLevel;
  if (envLevel && LOG_LEVELS[envLevel] !== undefined) {
    return envLevel;
  }
  return process.env.NODE_ENV === 'production' ? 'info' : 'debug';
}

// Format log entry for console output
function formatLog(entry: LogEntry): string {
  const parts = [
    `[${entry.timestamp}]`,
    `[${entry.level.toUpperCase()}]`,
  ];
  
  if (entry.context) {
    parts.push(`[${entry.context}]`);
  }
  
  if (entry.requestId) {
    parts.push(`[${entry.requestId}]`);
  }
  
  parts.push(entry.message);
  
  if (entry.duration !== undefined) {
    parts.push(`(${entry.duration}ms)`);
  }
  
  return parts.join(' ');
}

// Logger class
class Logger {
  private context?: string;
  private minLevel: LogLevel;
  
  constructor(context?: string) {
    this.context = context;
    this.minLevel = getMinLevel();
  }
  
  private shouldLog(level: LogLevel): boolean {
    return LOG_LEVELS[level] >= LOG_LEVELS[this.minLevel];
  }
  
  private log(level: LogLevel, message: string, data?: any): void {
    if (!this.shouldLog(level)) return;
    
    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      context: this.context,
    };
    
    if (data) {
      if (data instanceof Error) {
        entry.error = {
          name: data.name,
          message: data.message,
          stack: data.stack,
        };
      } else {
        entry.data = maskSensitiveData(data);
      }
    }
    
    const formatted = formatLog(entry);
    
    // Output based on environment
    if (process.env.LOG_FORMAT === 'json') {
      // JSON format for production/log aggregation
      const consoleMethod = level === 'error' || level === 'fatal' ? 'error' : 'log';
      console[consoleMethod](JSON.stringify(entry));
    } else {
      // Pretty format for development
      const color = this.getColor(level);
      const consoleMethod = level === 'error' || level === 'fatal' ? 'error' : 'log';
      console[consoleMethod](`${color}${formatted}\x1b[0m`);
      
      if (entry.data) {
        console[consoleMethod](entry.data);
      }
      if (entry.error?.stack) {
        console.error(entry.error.stack);
      }
    }
  }
  
  private getColor(level: LogLevel): string {
    const colors: Record<LogLevel, string> = {
      debug: '\x1b[90m',  // Gray
      info: '\x1b[36m',   // Cyan
      warn: '\x1b[33m',   // Yellow
      error: '\x1b[31m',  // Red
      fatal: '\x1b[35m',  // Magenta
    };
    return colors[level];
  }
  
  debug(message: string, data?: any): void {
    this.log('debug', message, data);
  }
  
  info(message: string, data?: any): void {
    this.log('info', message, data);
  }
  
  warn(message: string, data?: any): void {
    this.log('warn', message, data);
  }
  
  error(message: string, error?: Error | any): void {
    this.log('error', message, error);
  }
  
  fatal(message: string, error?: Error | any): void {
    this.log('fatal', message, error);
  }
  
  // Create a child logger with additional context
  child(context: string): Logger {
    const childContext = this.context 
      ? `${this.context}:${context}` 
      : context;
    return new Logger(childContext);
  }
  
  // Log with timing
  time(label: string): () => void {
    const start = Date.now();
    return () => {
      const duration = Date.now() - start;
      this.info(`${label} completed`, { duration });
    };
  }
  
  // Log API request
  request(method: string, path: string, options?: {
    userId?: string;
    statusCode?: number;
    duration?: number;
  }): void {
    const message = `${method} ${path}`;
    const data: any = {};
    
    if (options?.userId) data.userId = options.userId;
    if (options?.statusCode) data.statusCode = options.statusCode;
    if (options?.duration) data.duration = options.duration;
    
    const level: LogLevel = options?.statusCode && options.statusCode >= 500 
      ? 'error' 
      : options?.statusCode && options.statusCode >= 400 
        ? 'warn' 
        : 'info';
    
    this.log(level, message, Object.keys(data).length > 0 ? data : undefined);
  }
}

// Default logger instance
export const logger = new Logger();

// Factory function for creating context-specific loggers
export function createLogger(context: string): Logger {
  return new Logger(context);
}

// Export Logger class for type checking
export { Logger };








