// Primus Solutions - Mock User Data

import { User } from '../types';

export const mockUsers: User[] = [
  {
    id: 'user-001',
    email: 'demo@primussolutions.ai',
    name: 'Demo User',
    avatar: '/images/avatars/demo-user.png',
    credits: 5000,
    plan: 'professional',
    createdAt: new Date('2024-01-15'),
    lastLogin: new Date(),
  },
  {
    id: 'user-002',
    email: 'john.doe@example.com',
    name: 'John Doe',
    avatar: '/images/avatars/john-doe.png',
    credits: 2500,
    plan: 'starter',
    createdAt: new Date('2024-03-10'),
    lastLogin: new Date(),
  },
  {
    id: 'user-003',
    email: 'jane.smith@example.com',
    name: 'Jane Smith',
    avatar: '/images/avatars/jane-smith.png',
    credits: 10000,
    plan: 'enterprise',
    createdAt: new Date('2024-02-01'),
    lastLogin: new Date(),
  },
  {
    id: 'admin-001',
    email: 'admin@primussolutions.ai',
    name: 'Admin User',
    avatar: '/images/avatars/admin.png',
    credits: 999999,
    plan: 'enterprise',
    createdAt: new Date('2023-12-01'),
    lastLogin: new Date(),
  },
];

export const demoCredentials = {
  email: 'demo@primussolutions.ai',
  password: 'demo123',
};

export const getCurrentUser = (): User => {
  return mockUsers[0];
};

export const authenticateUser = (email: string, password: string): User | null => {
  // Mock authentication - in production this would call a real API
  if (email === demoCredentials.email && password === demoCredentials.password) {
    return mockUsers[0];
  }
  
  // For demo purposes, accept any valid email format with password "demo123"
  if (password === 'demo123' && email.includes('@')) {
    return {
      id: `user-${Date.now()}`,
      email,
      name: email.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
      credits: 1000,
      plan: 'free',
      createdAt: new Date(),
      lastLogin: new Date(),
    };
  }
  
  return null;
};


