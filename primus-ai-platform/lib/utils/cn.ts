// Primus Solutions - Utility Functions

import { type ClassValue, clsx } from 'clsx';

// Simple class name utility (no twMerge dependency)
export function cn(...inputs: ClassValue[]): string {
  return clsx(inputs);
}


