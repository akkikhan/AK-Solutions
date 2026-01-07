---
id: payments
title: Payments & Billing API
sidebar_label: Payments
---

# Payments & Billing API

The Payments API handles subscriptions, credit purchases, and billing operations. Supports Stripe integration with fallback to mock provider for development.

## Overview

Primus uses a hybrid billing model combining subscriptions (recurring plans) with a credit-based usage system. Users can subscribe to plans for monthly credit allocations or purchase credit packages on-demand.

## Payment Providers

| Provider | Environment | Description |
|----------|-------------|-------------|
| `stripe` | Production | Full Stripe integration for real payments |
| `mock` | Development | Simulated payments for testing |

The system automatically detects configured providers and falls back to mock when Stripe is not configured.

## Pricing Plans

| Plan | Price | Credits/Month | Features |
|------|-------|---------------|----------|
| **Free** | $0 | 100 | Basic AI tools, Community support |
| **Starter** | $19 | 1,000 | All tools, Email support, Priority processing |
| **Professional** | $49 | 5,000 | Premium tools, Priority support, API access, Teams |
| **Enterprise** | $199 | 25,000 | Custom integrations, SLA, SSO/SAML, Dedicated support |

## Credit Packages

| Package | Credits | Price | Bonus |
|---------|---------|-------|-------|
| Basic | 100 | $5 | - |
| Standard | 500 | $20 | +50 bonus |
| Premium | 1,000 | $35 | +150 bonus |
| Business | 5,000 | $150 | +1,000 bonus |

## Endpoints

### Create Checkout Session

Initiate a checkout flow for subscriptions or credit purchases.

```http
POST /api/payments/checkout
Content-Type: application/json

{
  "priceId": "price_professional_monthly",
  "mode": "subscription",
  "successUrl": "https://app.primus.ai/payment/success",
  "cancelUrl": "https://app.primus.ai/pricing"
}
```

**Parameters:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `priceId` | string | Yes | Price identifier from plan or package |
| `mode` | string | No | `subscription` or `payment` (default: subscription) |
| `successUrl` | string | No | Redirect URL on success |
| `cancelUrl` | string | No | Redirect URL on cancel |

**Response:**

```json
{
  "success": true,
  "sessionId": "cs_live_abc123...",
  "url": "https://checkout.stripe.com/pay/cs_live_abc123...",
  "provider": "stripe"
}
```

**Usage:**

```javascript
const { url } = await response.json();
window.location.href = url; // Redirect to checkout
```

### Get Pricing Plans

Retrieve available subscription plans.

```http
GET /api/payments/plans
```

**Response:**

```json
{
  "success": true,
  "plans": [
    {
      "id": "free",
      "name": "Free",
      "description": "Get started with basic AI features",
      "price": 0,
      "currency": "USD",
      "interval": "month",
      "credits": 100,
      "features": [
        "100 credits/month",
        "Basic AI tools",
        "Community support",
        "Standard processing"
      ]
    },
    {
      "id": "professional",
      "name": "Professional",
      "description": "For professionals and growing teams",
      "price": 49,
      "currency": "USD",
      "interval": "month",
      "credits": 5000,
      "popular": true,
      "features": [
        "5,000 credits/month",
        "All AI tools + premium",
        "Priority support",
        "Fastest processing",
        "Advanced analytics",
        "API access",
        "Team collaboration"
      ],
      "stripePriceId": "price_professional_monthly"
    }
  ]
}
```

### Get Credit Packages

Retrieve available one-time credit packages.

```http
GET /api/payments/credits
```

**Response:**

```json
{
  "success": true,
  "packages": [
    {
      "id": "credits-500",
      "name": "500 Credits",
      "credits": 500,
      "price": 20,
      "currency": "USD",
      "bonus": 50,
      "totalCredits": 550
    }
  ]
}
```

### Get Subscription Status

Check current subscription status.

```http
GET /api/payments/subscription
```

**Response:**

```json
{
  "success": true,
  "subscription": {
    "id": "sub_abc123",
    "planId": "professional",
    "status": "active",
    "currentPeriodStart": "2024-01-01T00:00:00Z",
    "currentPeriodEnd": "2024-02-01T00:00:00Z",
    "cancelAtPeriodEnd": false,
    "nextBillingDate": "2024-02-01T00:00:00Z",
    "amount": 49,
    "currency": "USD"
  },
  "credits": {
    "balance": 3500,
    "monthlyAllocation": 5000,
    "usedThisPeriod": 1500
  }
}
```

### Cancel Subscription

Cancel an active subscription.

```http
POST /api/payments/subscription/cancel
Content-Type: application/json

{
  "immediate": false
}
```

**Parameters:**

| Field | Type | Description |
|-------|------|-------------|
| `immediate` | boolean | If true, cancel immediately. Otherwise, cancel at period end. |

**Response:**

```json
{
  "success": true,
  "message": "Subscription will be cancelled at period end",
  "cancelAt": "2024-02-01T00:00:00Z"
}
```

### Purchase Credits

One-time credit purchase.

```http
POST /api/payments/credits/purchase
Content-Type: application/json

{
  "packageId": "credits-500"
}
```

**Response:**

```json
{
  "success": true,
  "checkoutUrl": "https://checkout.stripe.com/...",
  "package": {
    "name": "500 Credits",
    "credits": 500,
    "bonus": 50,
    "totalCredits": 550,
    "price": 20
  }
}
```

## Webhooks

### Stripe Webhook

Handle Stripe events for payment processing.

```http
POST /api/payments/webhook
Stripe-Signature: t=...,v1=...
```

**Handled Events:**

| Event | Action |
|-------|--------|
| `checkout.session.completed` | Activate subscription or add credits |
| `invoice.paid` | Renew subscription credits |
| `invoice.payment_failed` | Mark subscription as past_due |
| `customer.subscription.deleted` | Deactivate subscription |
| `customer.subscription.updated` | Update plan changes |

**Webhook Configuration:**

1. Set up webhook in Stripe Dashboard
2. Configure endpoint URL: `https://your-domain.com/api/payments/webhook`
3. Set `STRIPE_WEBHOOK_SECRET` environment variable

## Credit System

### Credit Costs by Tool

| Tool Category | Credits per Use |
|---------------|-----------------|
| Text Generation | 1 |
| Code Assistance | 1 |
| Image Generation | 5 |
| Voice Generation | 2 |
| Video Generation | 20 |
| Document Tools | 1 |
| App Builders | 15-20 |

### Check Credit Balance

```http
GET /api/auth/credits
```

**Response:**

```json
{
  "success": true,
  "credits": {
    "balance": 3500,
    "plan": "professional",
    "monthlyAllocation": 5000,
    "usedThisPeriod": 1500,
    "resetDate": "2024-02-01T00:00:00Z"
  }
}
```

## Configuration

### Environment Variables

```bash
# Stripe Configuration
STRIPE_SECRET_KEY=sk_live_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Application URLs
NEXT_PUBLIC_APP_URL=https://your-domain.com
```

### Testing with Mock Provider

When Stripe is not configured, the mock provider enables testing:

```javascript
// Mock checkout redirects to success URL immediately
const { url } = await createCheckoutSession({
  priceId: 'price_professional_monthly',
  mode: 'subscription'
});
// url = /payment/success?session_id=mock_cs_xxx
```

## Code Examples

### React Checkout Integration

```tsx
import { useState } from 'react';

export function PricingCard({ plan }) {
  const [loading, setLoading] = useState(false);

  const handleSubscribe = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/payments/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          priceId: plan.stripePriceId,
          mode: 'subscription'
        })
      });

      const { url } = await response.json();
      window.location.href = url;
    } catch (error) {
      console.error('Checkout failed:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pricing-card">
      <h3>{plan.name}</h3>
      <p>${plan.price}/month</p>
      <ul>
        {plan.features.map((f, i) => (
          <li key={i}>{f}</li>
        ))}
      </ul>
      <button onClick={handleSubscribe} disabled={loading}>
        {loading ? 'Processing...' : 'Subscribe'}
      </button>
    </div>
  );
}
```

### Server-Side Credit Validation

```typescript
import { authService } from '@/lib/services/auth-service';

export async function validateCredits(
  userId: string,
  required: number
): Promise<boolean> {
  const credits = await authService.getCredits(userId);
  
  if (credits.balance < required) {
    throw new Error(`Insufficient credits. Need ${required}, have ${credits.balance}`);
  }
  
  return true;
}
```

## Error Handling

| Status | Code | Description |
|--------|------|-------------|
| 400 | `INVALID_PRICE` | Invalid price ID |
| 401 | `UNAUTHORIZED` | Authentication required |
| 402 | `INSUFFICIENT_CREDITS` | Not enough credits |
| 402 | `PAYMENT_REQUIRED` | Payment failed |
| 500 | `PROVIDER_ERROR` | Payment provider error |

## Security Considerations

1. **Webhook Verification** - Always verify Stripe webhook signatures
2. **Server-Side Validation** - Never trust client-side credit checks
3. **Idempotency** - Handle duplicate webhook events gracefully
4. **PCI Compliance** - Card data never touches your servers (handled by Stripe)
