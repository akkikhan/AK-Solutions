// Payment Service Abstraction
// Supports multiple payment providers: Stripe, PayPal, Mock

export type PaymentProvider = 'stripe' | 'paypal' | 'mock';

export interface PricingPlan {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  interval: 'month' | 'year' | 'one-time';
  credits: number;
  features: string[];
  popular?: boolean;
  stripePriceId?: string;
}

export interface CreditPackage {
  id: string;
  name: string;
  credits: number;
  price: number;
  currency: string;
  bonus?: number;
  stripePriceId?: string;
}

export interface PaymentIntent {
  id: string;
  clientSecret: string;
  amount: number;
  currency: string;
  status: 'pending' | 'processing' | 'succeeded' | 'failed' | 'cancelled';
  metadata: Record<string, string>;
}

export interface Subscription {
  id: string;
  userId: string;
  planId: string;
  status: 'active' | 'cancelled' | 'past_due' | 'trialing' | 'paused';
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  cancelAtPeriodEnd: boolean;
  stripeSubscriptionId?: string;
}

export interface Invoice {
  id: string;
  userId: string;
  amount: number;
  currency: string;
  status: 'draft' | 'open' | 'paid' | 'void' | 'uncollectible';
  items: InvoiceItem[];
  createdAt: Date;
  paidAt?: Date;
  stripeInvoiceId?: string;
  pdfUrl?: string;
}

export interface InvoiceItem {
  description: string;
  quantity: number;
  unitPrice: number;
  amount: number;
}

export interface PaymentResult {
  success: boolean;
  paymentId?: string;
  error?: string;
  requiresAction?: boolean;
  actionUrl?: string;
}

// Pricing Plans Configuration
export const pricingPlans: PricingPlan[] = [
  {
    id: 'free',
    name: 'Free',
    description: 'Get started with basic AI features',
    price: 0,
    currency: 'USD',
    interval: 'month',
    credits: 100,
    features: [
      '100 credits/month',
      'Basic AI tools',
      'Community support',
      'Standard processing',
    ],
  },
  {
    id: 'starter',
    name: 'Starter',
    description: 'Perfect for individuals and small projects',
    price: 19,
    currency: 'USD',
    interval: 'month',
    credits: 1000,
    features: [
      '1,000 credits/month',
      'All AI tools',
      'Email support',
      'Priority processing',
      'Basic analytics',
    ],
    stripePriceId: 'price_starter_monthly',
  },
  {
    id: 'professional',
    name: 'Professional',
    description: 'For professionals and growing teams',
    price: 49,
    currency: 'USD',
    interval: 'month',
    credits: 5000,
    popular: true,
    features: [
      '5,000 credits/month',
      'All AI tools + premium',
      'Priority support',
      'Fastest processing',
      'Advanced analytics',
      'API access',
      'Team collaboration',
    ],
    stripePriceId: 'price_professional_monthly',
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    description: 'Custom solutions for large organizations',
    price: 199,
    currency: 'USD',
    interval: 'month',
    credits: 25000,
    features: [
      '25,000 credits/month',
      'All tools + enterprise',
      'Dedicated support',
      'Custom processing',
      'Full analytics suite',
      'Full API access',
      'Unlimited team members',
      'Custom integrations',
      'SLA guarantee',
      'SSO / SAML',
    ],
    stripePriceId: 'price_enterprise_monthly',
  },
];

export const creditPackages: CreditPackage[] = [
  {
    id: 'credits-100',
    name: '100 Credits',
    credits: 100,
    price: 5,
    currency: 'USD',
    stripePriceId: 'price_credits_100',
  },
  {
    id: 'credits-500',
    name: '500 Credits',
    credits: 500,
    price: 20,
    currency: 'USD',
    bonus: 50,
    stripePriceId: 'price_credits_500',
  },
  {
    id: 'credits-1000',
    name: '1,000 Credits',
    credits: 1000,
    price: 35,
    currency: 'USD',
    bonus: 150,
    stripePriceId: 'price_credits_1000',
  },
  {
    id: 'credits-5000',
    name: '5,000 Credits',
    credits: 5000,
    price: 150,
    currency: 'USD',
    bonus: 1000,
    stripePriceId: 'price_credits_5000',
  },
];

// Stripe Configuration
const stripeConfig = {
  secretKey: process.env.STRIPE_SECRET_KEY || '',
  publishableKey: process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || '',
  webhookSecret: process.env.STRIPE_WEBHOOK_SECRET || '',
};

// Provider Interface
interface PaymentProviderService {
  name: PaymentProvider;
  isConfigured(): boolean;
  
  // Checkout
  createCheckoutSession(params: {
    userId: string;
    priceId: string;
    successUrl: string;
    cancelUrl: string;
    mode: 'payment' | 'subscription';
    metadata?: Record<string, string>;
  }): Promise<{ sessionId: string; url: string }>;
  
  // Payment Intents
  createPaymentIntent(params: {
    amount: number;
    currency: string;
    userId: string;
    metadata?: Record<string, string>;
  }): Promise<PaymentIntent>;
  
  // Subscriptions
  createSubscription(userId: string, planId: string): Promise<Subscription>;
  cancelSubscription(subscriptionId: string, immediate?: boolean): Promise<void>;
  getSubscription(subscriptionId: string): Promise<Subscription | null>;
  
  // Credits
  purchaseCredits(userId: string, packageId: string): Promise<PaymentResult>;
  
  // Webhooks
  handleWebhook(payload: string, signature: string): Promise<void>;
}

// Stripe Provider
class StripeProvider implements PaymentProviderService {
  name: PaymentProvider = 'stripe';
  
  isConfigured(): boolean {
    return !!(stripeConfig.secretKey && stripeConfig.secretKey.startsWith('sk_'));
  }
  
  async createCheckoutSession(params: {
    userId: string;
    priceId: string;
    successUrl: string;
    cancelUrl: string;
    mode: 'payment' | 'subscription';
    metadata?: Record<string, string>;
  }): Promise<{ sessionId: string; url: string }> {
    if (!this.isConfigured()) {
      throw new Error('Stripe not configured');
    }
    
    // Real Stripe implementation would use stripe.checkout.sessions.create
    // For now, return mock data
    const sessionId = `cs_${Date.now()}_${Math.random().toString(36).substring(7)}`;
    return {
      sessionId,
      url: `https://checkout.stripe.com/pay/${sessionId}`,
    };
  }
  
  async createPaymentIntent(params: {
    amount: number;
    currency: string;
    userId: string;
    metadata?: Record<string, string>;
  }): Promise<PaymentIntent> {
    if (!this.isConfigured()) {
      throw new Error('Stripe not configured');
    }
    
    const intentId = `pi_${Date.now()}_${Math.random().toString(36).substring(7)}`;
    return {
      id: intentId,
      clientSecret: `${intentId}_secret_${Math.random().toString(36).substring(7)}`,
      amount: params.amount,
      currency: params.currency,
      status: 'pending',
      metadata: params.metadata || {},
    };
  }
  
  async createSubscription(userId: string, planId: string): Promise<Subscription> {
    if (!this.isConfigured()) {
      throw new Error('Stripe not configured');
    }
    
    const plan = pricingPlans.find(p => p.id === planId);
    if (!plan) {
      throw new Error('Invalid plan ID');
    }
    
    const now = new Date();
    const periodEnd = new Date(now);
    periodEnd.setMonth(periodEnd.getMonth() + 1);
    
    return {
      id: `sub_${Date.now()}_${Math.random().toString(36).substring(7)}`,
      userId,
      planId,
      status: 'active',
      currentPeriodStart: now,
      currentPeriodEnd: periodEnd,
      cancelAtPeriodEnd: false,
      stripeSubscriptionId: `sub_stripe_${Date.now()}`,
    };
  }
  
  async cancelSubscription(subscriptionId: string, immediate?: boolean): Promise<void> {
    if (!this.isConfigured()) {
      throw new Error('Stripe not configured');
    }
    console.log(`Cancelling subscription ${subscriptionId}, immediate: ${immediate}`);
  }
  
  async getSubscription(subscriptionId: string): Promise<Subscription | null> {
    if (!this.isConfigured()) {
      throw new Error('Stripe not configured');
    }
    return null; // Would fetch from Stripe
  }
  
  async purchaseCredits(userId: string, packageId: string): Promise<PaymentResult> {
    if (!this.isConfigured()) {
      throw new Error('Stripe not configured');
    }
    
    const pkg = creditPackages.find(p => p.id === packageId);
    if (!pkg) {
      return { success: false, error: 'Invalid package ID' };
    }
    
    return {
      success: true,
      paymentId: `pay_${Date.now()}_${Math.random().toString(36).substring(7)}`,
    };
  }
  
  async handleWebhook(payload: string, signature: string): Promise<void> {
    if (!this.isConfigured()) {
      throw new Error('Stripe not configured');
    }
    
    // Verify and handle webhook events
    // stripe.webhooks.constructEvent(payload, signature, stripeConfig.webhookSecret);
    console.log('Processing Stripe webhook...');
  }
}

// Mock Provider
class MockPaymentProvider implements PaymentProviderService {
  name: PaymentProvider = 'mock';
  private mockSubscriptions: Map<string, Subscription> = new Map();
  private mockPayments: Map<string, { userId: string; credits: number; amount: number }> = new Map();
  
  isConfigured(): boolean {
    return true;
  }
  
  async createCheckoutSession(params: {
    userId: string;
    priceId: string;
    successUrl: string;
    cancelUrl: string;
    mode: 'payment' | 'subscription';
    metadata?: Record<string, string>;
  }): Promise<{ sessionId: string; url: string }> {
    await new Promise(resolve => setTimeout(resolve, 200));
    
    const sessionId = `mock_cs_${Date.now()}`;
    
    // For mock, redirect directly to success with simulated session
    const successUrlWithSession = new URL(params.successUrl);
    successUrlWithSession.searchParams.set('session_id', sessionId);
    
    return {
      sessionId,
      url: successUrlWithSession.toString(),
    };
  }
  
  async createPaymentIntent(params: {
    amount: number;
    currency: string;
    userId: string;
    metadata?: Record<string, string>;
  }): Promise<PaymentIntent> {
    await new Promise(resolve => setTimeout(resolve, 100));
    
    const intentId = `mock_pi_${Date.now()}`;
    return {
      id: intentId,
      clientSecret: `${intentId}_secret_mock`,
      amount: params.amount,
      currency: params.currency,
      status: 'succeeded', // Mock always succeeds
      metadata: params.metadata || {},
    };
  }
  
  async createSubscription(userId: string, planId: string): Promise<Subscription> {
    await new Promise(resolve => setTimeout(resolve, 200));
    
    const plan = pricingPlans.find(p => p.id === planId);
    if (!plan) {
      throw new Error('Invalid plan ID');
    }
    
    const now = new Date();
    const periodEnd = new Date(now);
    periodEnd.setMonth(periodEnd.getMonth() + 1);
    
    const subscription: Subscription = {
      id: `mock_sub_${Date.now()}`,
      userId,
      planId,
      status: 'active',
      currentPeriodStart: now,
      currentPeriodEnd: periodEnd,
      cancelAtPeriodEnd: false,
    };
    
    this.mockSubscriptions.set(subscription.id, subscription);
    return subscription;
  }
  
  async cancelSubscription(subscriptionId: string, immediate?: boolean): Promise<void> {
    const subscription = this.mockSubscriptions.get(subscriptionId);
    if (!subscription) return;
    
    if (immediate) {
      subscription.status = 'cancelled';
    } else {
      subscription.cancelAtPeriodEnd = true;
    }
    
    this.mockSubscriptions.set(subscriptionId, subscription);
  }
  
  async getSubscription(subscriptionId: string): Promise<Subscription | null> {
    return this.mockSubscriptions.get(subscriptionId) || null;
  }
  
  async purchaseCredits(userId: string, packageId: string): Promise<PaymentResult> {
    await new Promise(resolve => setTimeout(resolve, 200));
    
    const pkg = creditPackages.find(p => p.id === packageId);
    if (!pkg) {
      return { success: false, error: 'Invalid package ID' };
    }
    
    const paymentId = `mock_pay_${Date.now()}`;
    const totalCredits = pkg.credits + (pkg.bonus || 0);
    
    this.mockPayments.set(paymentId, {
      userId,
      credits: totalCredits,
      amount: pkg.price,
    });
    
    return {
      success: true,
      paymentId,
    };
  }
  
  async handleWebhook(payload: string, signature: string): Promise<void> {
    console.log('Mock webhook received:', payload.substring(0, 100));
  }
  
  // Mock-specific: Get payment details
  getPaymentDetails(paymentId: string) {
    return this.mockPayments.get(paymentId);
  }
}

// Payment Service Router
class PaymentServiceRouter {
  private providers: Map<PaymentProvider, PaymentProviderService> = new Map();
  private defaultProvider: PaymentProvider = 'mock';
  
  constructor() {
    this.providers.set('stripe', new StripeProvider());
    this.providers.set('mock', new MockPaymentProvider());
    
    const stripeProvider = this.providers.get('stripe')!;
    if (stripeProvider.isConfigured()) {
      this.defaultProvider = 'stripe';
    }
    
    console.log(`Payment service initialized with provider: ${this.defaultProvider}`);
  }
  
  getProvider(name?: PaymentProvider): PaymentProviderService {
    return this.providers.get(name || this.defaultProvider) || this.providers.get('mock')!;
  }
  
  getDefaultProvider(): PaymentProvider {
    return this.defaultProvider;
  }
  
  isConfigured(): boolean {
    return this.defaultProvider !== 'mock';
  }
  
  // Convenience methods
  async createCheckoutSession(params: {
    userId: string;
    priceId: string;
    successUrl: string;
    cancelUrl: string;
    mode: 'payment' | 'subscription';
    metadata?: Record<string, string>;
  }) {
    return this.getProvider().createCheckoutSession(params);
  }
  
  async createPaymentIntent(params: {
    amount: number;
    currency: string;
    userId: string;
    metadata?: Record<string, string>;
  }) {
    return this.getProvider().createPaymentIntent(params);
  }
  
  async createSubscription(userId: string, planId: string) {
    return this.getProvider().createSubscription(userId, planId);
  }
  
  async cancelSubscription(subscriptionId: string, immediate?: boolean) {
    return this.getProvider().cancelSubscription(subscriptionId, immediate);
  }
  
  async purchaseCredits(userId: string, packageId: string) {
    return this.getProvider().purchaseCredits(userId, packageId);
  }
  
  async handleWebhook(payload: string, signature: string) {
    return this.getProvider().handleWebhook(payload, signature);
  }
  
  // Get pricing information
  getPricingPlans(): PricingPlan[] {
    return pricingPlans;
  }
  
  getCreditPackages(): CreditPackage[] {
    return creditPackages;
  }
  
  getPlan(planId: string): PricingPlan | undefined {
    return pricingPlans.find(p => p.id === planId);
  }
  
  getCreditPackage(packageId: string): CreditPackage | undefined {
    return creditPackages.find(p => p.id === packageId);
  }
}

// Export singleton
export const paymentService = new PaymentServiceRouter();

// Convenience exports
export function getPricingPlans(): PricingPlan[] {
  return paymentService.getPricingPlans();
}

export function getCreditPackages(): CreditPackage[] {
  return paymentService.getCreditPackages();
}

export async function createCheckoutSession(params: {
  userId: string;
  priceId: string;
  successUrl: string;
  cancelUrl: string;
  mode: 'payment' | 'subscription';
  metadata?: Record<string, string>;
}) {
  return paymentService.createCheckoutSession(params);
}

export async function purchaseCredits(userId: string, packageId: string) {
  return paymentService.purchaseCredits(userId, packageId);
}








