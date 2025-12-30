// Primus Solutions - Mock Pricing Data

import { PricingPlan, CreditTransaction } from '../types';

export const pricingPlans: PricingPlan[] = [
  {
    id: 'plan-free',
    name: 'Free',
    description: 'Perfect for trying out Primus Solutions',
    price: 0,
    billingPeriod: 'monthly',
    credits: 100,
    features: [
      '100 credits per month',
      'Access to basic AI apps',
      'Community support',
      'Standard generation speed',
      'Basic export options',
    ],
  },
  {
    id: 'plan-starter',
    name: 'Starter',
    description: 'Great for individuals and hobbyists',
    price: 9.99,
    billingPeriod: 'monthly',
    credits: 1000,
    features: [
      '1,000 credits per month',
      'Access to all AI apps',
      'Email support',
      'Faster generation speed',
      'HD export options',
      'Priority queue',
    ],
  },
  {
    id: 'plan-professional',
    name: 'Professional',
    description: 'Best for professionals and creators',
    price: 29.99,
    billingPeriod: 'monthly',
    credits: 5000,
    isPopular: true,
    features: [
      '5,000 credits per month',
      'Access to all AI apps',
      'Priority support',
      'Fastest generation speed',
      '4K export options',
      'API access',
      'Custom workflows',
      'Advanced analytics',
    ],
  },
  {
    id: 'plan-enterprise',
    name: 'Enterprise',
    description: 'For teams and businesses',
    price: 99.99,
    billingPeriod: 'monthly',
    credits: 25000,
    isBusiness: true,
    features: [
      '25,000 credits per month',
      'Unlimited team members',
      'Dedicated support',
      'Fastest generation speed',
      '8K export options',
      'Full API access',
      'Custom model training',
      'SLA guarantee',
      'White-label options',
      'Custom integrations',
    ],
  },
];

export const creditPackages = [
  { id: 'credit-100', credits: 100, price: 4.99, bonus: 0 },
  { id: 'credit-500', credits: 500, price: 19.99, bonus: 50, isPopular: false },
  { id: 'credit-1000', credits: 1000, price: 34.99, bonus: 150, isPopular: true },
  { id: 'credit-5000', credits: 5000, price: 149.99, bonus: 1000 },
  { id: 'credit-10000', credits: 10000, price: 249.99, bonus: 2500 },
];

export const mockTransactions: CreditTransaction[] = [
  {
    id: 'txn-001',
    userId: 'user-001',
    amount: 5000,
    type: 'purchase',
    description: 'Professional Plan - Monthly',
    createdAt: new Date('2024-12-01'),
  },
  {
    id: 'txn-002',
    userId: 'user-001',
    amount: -15,
    type: 'usage',
    description: 'Primus Imagine - 3 images generated',
    appId: 'app-image-001',
    createdAt: new Date('2024-12-10'),
  },
  {
    id: 'txn-003',
    userId: 'user-001',
    amount: -10,
    type: 'usage',
    description: 'Primus Chat - 10 messages',
    appId: 'app-text-001',
    createdAt: new Date('2024-12-11'),
  },
  {
    id: 'txn-004',
    userId: 'user-001',
    amount: -30,
    type: 'usage',
    description: 'Primus Video - 3 videos generated',
    appId: 'app-video-001',
    createdAt: new Date('2024-12-12'),
  },
  {
    id: 'txn-005',
    userId: 'user-001',
    amount: 500,
    type: 'bonus',
    description: 'Welcome bonus credits',
    createdAt: new Date('2024-12-01'),
  },
  {
    id: 'txn-006',
    userId: 'user-001',
    amount: -6,
    type: 'usage',
    description: 'Primus Voice - 2 audio files',
    appId: 'app-voice-001',
    createdAt: new Date('2024-12-13'),
  },
];

export const getPlanById = (planId: string): PricingPlan | undefined => {
  return pricingPlans.find(plan => plan.id === planId);
};

export const getUserTransactions = (userId: string): CreditTransaction[] => {
  return mockTransactions.filter(txn => txn.userId === userId);
};


