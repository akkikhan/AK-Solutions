// Primus Solutions - Type Definitions

export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  credits: number;
  plan: 'free' | 'starter' | 'professional' | 'enterprise';
  createdAt: Date;
  lastLogin: Date;
}

export interface AIApp {
  id: string;
  name: string;
  slug: string;
  description: string;
  shortDescription: string;
  icon: string;
  category: AIAppCategory;
  features: string[];
  creditCost: number;
  isNewApp?: boolean;
  isPopular?: boolean;
  isFeatured?: boolean;
  status: 'active' | 'beta' | 'coming-soon';
  usage: number;
  rating: number;
  reviews: number;
}

export type AIAppCategory = 
  | 'text'
  | 'image'
  | 'voice'
  | 'video'
  | 'document'
  | 'avatar'
  | 'coding'
  | 'analytics'
  | 'other';

export interface APIProduct {
  id: string;
  name: string;
  description: string;
  endpoint: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  category: string;
  pricing: APIPricing;
  documentation: string;
  isAvailable: boolean;
}

export interface APIPricing {
  perRequest?: number;
  perThousandTokens?: number;
  monthlyQuota?: number;
}

export interface CreditTransaction {
  id: string;
  userId: string;
  amount: number;
  type: 'purchase' | 'usage' | 'refund' | 'bonus';
  description: string;
  appId?: string;
  createdAt: Date;
}

export interface PricingPlan {
  id: string;
  name: string;
  description: string;
  price: number;
  billingPeriod: 'monthly' | 'yearly';
  credits: number;
  features: string[];
  isPopular?: boolean;
  isBusiness?: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
  metadata?: Record<string, unknown>;
}

export interface GeneratedImage {
  id: string;
  prompt: string;
  url: string;
  width: number;
  height: number;
  style: string;
  createdAt: Date;
}

export interface GeneratedVoice {
  id: string;
  text: string;
  audioUrl: string;
  voice: string;
  duration: number;
  createdAt: Date;
}

export interface GeneratedVideo {
  id: string;
  prompt: string;
  videoUrl: string;
  thumbnailUrl: string;
  duration: number;
  resolution: string;
  createdAt: Date;
}

export interface Document {
  id: string;
  title: string;
  content: string;
  type: 'document' | 'presentation' | 'spreadsheet';
  createdAt: Date;
  updatedAt: Date;
}

export interface Avatar {
  id: string;
  name: string;
  imageUrl: string;
  style: string;
  features: AvatarFeatures;
  createdAt: Date;
}

export interface AvatarFeatures {
  gender: string;
  hairColor: string;
  skinTone: string;
  accessories: string[];
}

export interface DashboardStats {
  totalCredits: number;
  usedCredits: number;
  appsUsed: number;
  generationsToday: number;
  totalGenerations: number;
}

export interface AdminStats {
  totalUsers: number;
  activeUsers: number;
  totalRevenue: number;
  totalGenerations: number;
  popularApps: { appId: string; usage: number }[];
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  read: boolean;
  createdAt: Date;
}


