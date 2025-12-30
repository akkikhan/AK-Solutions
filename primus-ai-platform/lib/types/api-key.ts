// API Key Types

export interface APIKey {
  id: string;
  name: string;
  key: string;
  createdAt: Date;
  expiresAt: Date | null; // null for eternal
  quota: number | null; // null for unlimited
  dailyQuota: number | null; // null for unlimited
  usedQuota: number;
  usedDailyQuota: number;
  isActive: boolean;
  lastUsed?: Date;
}

export interface APIKeyFormData {
  name: string;
  expiresAt: Date | null;
  quota: number | null;
  dailyQuota: number | null;
}

