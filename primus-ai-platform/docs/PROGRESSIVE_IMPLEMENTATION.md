# Progressive Implementation Plan
## Branch Mapping & Step-by-Step Guide

**Starting Point**: Current MVP with local Ollama + Mock Auth  
**End Point**: Full Production GOAL 1  
**Approach**: Progressive enhancement - each step is testable and deployable

---

## Branch Structure Overview

```
goal-1-foundation (base)
│
├── phase-1.0-baseline           # Current state validation
│   ├── feature/1.0.1-ollama-validation
│   ├── feature/1.0.2-mock-auth-cleanup
│   └── feature/1.0.3-local-storage
│
├── phase-1.1-database           # Database layer (still mock auth)
│   ├── feature/1.1.1-mongodb-local
│   ├── feature/1.1.2-user-persistence
│   ├── feature/1.1.3-credit-persistence
│   └── feature/1.1.4-content-persistence
│
├── phase-1.2-ai-providers       # Multi-provider AI (still mock auth)
│   ├── feature/1.2.1-provider-abstraction
│   ├── feature/1.2.2-openai-integration
│   ├── feature/1.2.3-anthropic-integration
│   ├── feature/1.2.4-huggingface-integration
│   └── feature/1.2.5-fallback-chain
│
├── phase-1.3-storage            # File storage (still mock auth)
│   ├── feature/1.3.1-local-file-storage
│   ├── feature/1.3.2-azure-blob-storage
│   └── feature/1.3.3-cdn-integration
│
├── phase-1.4-auth-real          # Real authentication
│   ├── feature/1.4.1-azure-ad-setup
│   ├── feature/1.4.2-jwt-validation
│   ├── feature/1.4.3-social-login
│   └── feature/1.4.4-session-management
│
├── phase-1.5-payments           # Payment system
│   ├── feature/1.5.1-stripe-checkout
│   ├── feature/1.5.2-subscription-management
│   ├── feature/1.5.3-webhook-handlers
│   └── feature/1.5.4-invoice-generation
│
├── phase-1.6-enterprise         # Enterprise features
│   ├── feature/1.6.1-team-management
│   ├── feature/1.6.2-rbac
│   ├── feature/1.6.3-audit-logging
│   └── feature/1.6.4-admin-dashboard
│
├── phase-1.7-api-gateway        # Production API
│   ├── feature/1.7.1-rate-limiting
│   ├── feature/1.7.2-caching
│   ├── feature/1.7.3-api-keys
│   └── feature/1.7.4-monitoring
│
└── phase-1.8-security           # Security & compliance
    ├── feature/1.8.1-input-validation
    ├── feature/1.8.2-encryption
    ├── feature/1.8.3-security-headers
    └── feature/1.8.4-compliance-logging
```

---

## Phase 1.0: Baseline Validation (Current State)

**Goal**: Validate and stabilize what we already have

### Branch: `phase-1.0-baseline`

| Feature Branch | Task | Status | Dependencies |
|----------------|------|--------|--------------|
| `feature/1.0.1-ollama-validation` | Ensure Ollama integration works | Pending | Ollama running |
| `feature/1.0.2-mock-auth-cleanup` | Clean up mock auth, add proper error handling | Pending | None |
| `feature/1.0.3-local-storage` | Implement local file storage for dev | Pending | None |

### Implementation Steps

#### 1.0.1 Ollama Validation

```typescript
// Validate current Ollama service works
// File: lib/services/ollama.ts

// Test endpoints:
// - GET /api/health/ollama - Check Ollama availability
// - POST /api/generate/text - Test text generation
// - POST /api/generate/chat - Test chat completion

// Acceptance Criteria:
// [ ] Ollama health check returns status
// [ ] Text generation works with llama2 or available model
// [ ] Chat completion maintains context
// [ ] Proper error handling when Ollama is down
```

#### 1.0.2 Mock Auth Cleanup

```typescript
// Clean up mock auth for better testing
// File: lib/store/auth-store.ts

// Improvements:
// - Add proper TypeScript types
// - Add loading states
// - Add error messages
// - Add session expiry (mock)
// - Prepare hooks for real auth

// Acceptance Criteria:
// [ ] Login/logout works reliably
// [ ] Error states display properly
// [ ] Session persists across refreshes
// [ ] Logout clears all state
```

#### 1.0.3 Local Storage

```typescript
// Implement local file storage for development
// File: lib/services/storage-local.ts

interface LocalStorageService {
  saveFile(userId: string, file: Buffer, metadata: FileMetadata): Promise<string>;
  getFile(fileId: string): Promise<Buffer>;
  deleteFile(fileId: string): Promise<void>;
  listFiles(userId: string): Promise<FileMetadata[]>;
}

// Save to: public/uploads/{userId}/{fileId}
// For development only - will be replaced by Azure Blob

// Acceptance Criteria:
// [ ] Can save generated images locally
// [ ] Can retrieve saved files
// [ ] Files organized by user
// [ ] Cleanup old files (30 day retention)
```

### Validation Checklist

- [ ] Application starts without errors
- [ ] Can login with demo credentials
- [ ] Can generate text with Ollama
- [ ] Can generate images (placeholder or Ollama if available)
- [ ] Credits are tracked (in memory)
- [ ] All 60+ tools render correctly

---

## Phase 1.1: Database Layer (MongoDB/Cosmos)

**Goal**: Replace in-memory storage with database persistence

### Branch: `phase-1.1-database`

| Feature Branch | Task | Requires |
|----------------|------|----------|
| `feature/1.1.1-mongodb-local` | Local MongoDB setup | Docker or MongoDB local |
| `feature/1.1.2-user-persistence` | User data in database | 1.1.1 |
| `feature/1.1.3-credit-persistence` | Credit transactions in database | 1.1.2 |
| `feature/1.1.4-content-persistence` | Generated content tracking | 1.1.2 |

### Database Schema

```typescript
// lib/models/User.ts - Enhanced
interface User {
  _id: ObjectId;
  email: string;
  name: string;
  avatar?: string;
  credits: number;
  plan: 'free' | 'starter' | 'professional' | 'enterprise';
  preferences: {
    theme: 'light' | 'dark';
    notifications: boolean;
    language: string;
  };
  createdAt: Date;
  updatedAt: Date;
  lastLogin: Date;
}

// lib/models/CreditTransaction.ts - New
interface CreditTransaction {
  _id: ObjectId;
  userId: ObjectId;
  amount: number;
  type: 'purchase' | 'usage' | 'refund' | 'bonus';
  description: string;
  toolId?: string;
  metadata?: Record<string, any>;
  balanceAfter: number;
  createdAt: Date;
}

// lib/models/GeneratedContent.ts - New
interface GeneratedContent {
  _id: ObjectId;
  userId: ObjectId;
  toolId: string;
  type: 'image' | 'video' | 'audio' | 'text' | 'code';
  prompt: string;
  outputUrl?: string;
  outputText?: string;
  creditsUsed: number;
  metadata: Record<string, any>;
  createdAt: Date;
  expiresAt?: Date;
}
```

### Validation Checklist

- [ ] MongoDB connects successfully
- [ ] User registration creates database record
- [ ] Login retrieves user from database
- [ ] Credits persist across sessions
- [ ] Credit history is tracked
- [ ] Generated content is logged

---

## Phase 1.2: Multi-Provider AI

**Goal**: Add multiple AI providers with fallback

### Branch: `phase-1.2-ai-providers`

| Feature Branch | Task | API Key Required |
|----------------|------|------------------|
| `feature/1.2.1-provider-abstraction` | Create provider interface | None |
| `feature/1.2.2-openai-integration` | Add OpenAI support | OPENAI_API_KEY |
| `feature/1.2.3-anthropic-integration` | Add Anthropic support | ANTHROPIC_API_KEY |
| `feature/1.2.4-huggingface-integration` | Add HuggingFace support | HF_API_TOKEN |
| `feature/1.2.5-fallback-chain` | Implement fallback logic | All above |

### Provider Architecture

```typescript
// lib/ai/provider-interface.ts
interface AIProvider {
  name: string;
  isAvailable(): Promise<boolean>;
  generateText(prompt: string, options: TextOptions): Promise<TextResult>;
  generateImage?(prompt: string, options: ImageOptions): Promise<ImageResult>;
  generateSpeech?(text: string, options: SpeechOptions): Promise<AudioResult>;
}

// lib/ai/providers/ollama-provider.ts
class OllamaProvider implements AIProvider {
  name = 'ollama';
  // Local Ollama - always first choice for dev
}

// lib/ai/providers/openai-provider.ts
class OpenAIProvider implements AIProvider {
  name = 'openai';
  // Cloud provider - production fallback
}

// lib/ai/provider-router.ts
class ProviderRouter {
  private providers: AIProvider[] = [
    new OllamaProvider(),    // Try local first
    new OpenAIProvider(),    // Then OpenAI
    new AnthropicProvider(), // Then Anthropic
    new HuggingFaceProvider() // Then HuggingFace
  ];
  
  async generate(type: 'text' | 'image', params: any): Promise<Result> {
    for (const provider of this.providers) {
      if (await provider.isAvailable()) {
        try {
          return await provider.generate(type, params);
        } catch (error) {
          console.log(`${provider.name} failed, trying next...`);
          continue;
        }
      }
    }
    throw new Error('All providers unavailable');
  }
}
```

### Validation Checklist

- [ ] Ollama works as primary provider
- [ ] OpenAI works when Ollama down (if key provided)
- [ ] Fallback chain executes correctly
- [ ] Provider status shown in UI
- [ ] Cost tracking per provider

---

## Phase 1.3: File Storage

**Goal**: Implement proper file storage for generated content

### Branch: `phase-1.3-storage`

| Feature Branch | Task | Requires |
|----------------|------|----------|
| `feature/1.3.1-local-file-storage` | Enhanced local storage | None |
| `feature/1.3.2-azure-blob-storage` | Azure Blob integration | AZURE_BLOB_CONNECTION_STRING |
| `feature/1.3.3-cdn-integration` | CDN for fast delivery | Azure CDN |

### Storage Architecture

```typescript
// lib/storage/storage-interface.ts
interface StorageProvider {
  upload(file: Buffer, path: string, metadata: Metadata): Promise<string>;
  download(path: string): Promise<Buffer>;
  delete(path: string): Promise<void>;
  getSignedUrl(path: string, expiresIn: number): Promise<string>;
}

// lib/storage/providers/local-storage.ts
class LocalStorageProvider implements StorageProvider {
  // For development - saves to public/uploads
}

// lib/storage/providers/azure-blob-storage.ts
class AzureBlobProvider implements StorageProvider {
  // For production - saves to Azure Blob
}

// lib/storage/storage-service.ts
class StorageService {
  private provider: StorageProvider;
  
  constructor() {
    this.provider = process.env.AZURE_BLOB_CONNECTION_STRING
      ? new AzureBlobProvider()
      : new LocalStorageProvider();
  }
}
```

### Validation Checklist

- [ ] Local storage works for development
- [ ] Azure Blob works when configured
- [ ] URLs are accessible
- [ ] Old files cleaned up
- [ ] File size limits enforced

---

## Phase 1.4: Real Authentication

**Goal**: Replace mock auth with Azure AD

### Branch: `phase-1.4-auth-real`

| Feature Branch | Task | Requires |
|----------------|------|----------|
| `feature/1.4.1-azure-ad-setup` | Configure Azure AD | Azure AD B2C tenant |
| `feature/1.4.2-jwt-validation` | Validate tokens | 1.4.1 |
| `feature/1.4.3-social-login` | Google, GitHub, Microsoft | OAuth app registrations |
| `feature/1.4.4-session-management` | Proper sessions | Redis or session store |

### Auth Flow

```
1. User clicks "Sign In"
2. Redirect to Azure AD B2C login page
3. User authenticates (email/password or social)
4. Azure returns JWT token
5. Token stored in httpOnly cookie
6. API validates token on each request
7. Token refresh before expiry
8. Logout clears cookie and revokes token
```

### Backward Compatibility

```typescript
// Keep mock auth available for development
// lib/auth/auth-service.ts

class AuthService {
  async authenticate(credentials: Credentials): Promise<User> {
    if (process.env.USE_MOCK_AUTH === 'true') {
      return this.mockAuth.authenticate(credentials);
    }
    return this.azureAuth.authenticate(credentials);
  }
}
```

### Validation Checklist

- [ ] Azure AD login works
- [ ] Token validation on API calls
- [ ] Social login works (at least Google)
- [ ] Session persists correctly
- [ ] Logout works completely
- [ ] Mock auth still works for dev

---

## Phase 1.5: Payment System

**Goal**: Integrate Stripe for payments

### Branch: `phase-1.5-payments`

| Feature Branch | Task | Requires |
|----------------|------|----------|
| `feature/1.5.1-stripe-checkout` | Checkout flow | STRIPE_SECRET_KEY |
| `feature/1.5.2-subscription-management` | Manage subscriptions | 1.5.1 |
| `feature/1.5.3-webhook-handlers` | Handle Stripe events | Stripe webhook secret |
| `feature/1.5.4-invoice-generation` | Generate invoices | 1.5.2 |

### Payment Flow

```
1. User selects plan/credits
2. Create Stripe Checkout session
3. Redirect to Stripe payment page
4. User completes payment
5. Stripe webhook triggers
6. Update user credits/plan
7. Send confirmation email
```

### Validation Checklist

- [ ] Can purchase credits (test mode)
- [ ] Can subscribe to plans
- [ ] Webhooks update database
- [ ] Subscription upgrades work
- [ ] Cancellation works
- [ ] Invoices generated

---

## Phase 1.6: Enterprise Features

**Goal**: Add team and organization features

### Branch: `phase-1.6-enterprise`

| Feature Branch | Task | Requires |
|----------------|------|----------|
| `feature/1.6.1-team-management` | Create/manage teams | Database |
| `feature/1.6.2-rbac` | Role-based access | 1.6.1 |
| `feature/1.6.3-audit-logging` | Track all actions | 1.6.1 |
| `feature/1.6.4-admin-dashboard` | Admin controls | 1.6.2 |

---

## Phase 1.7: API Gateway

**Goal**: Production-ready API layer

### Branch: `phase-1.7-api-gateway`

| Feature Branch | Task | Requires |
|----------------|------|----------|
| `feature/1.7.1-rate-limiting` | Request throttling | Redis |
| `feature/1.7.2-caching` | Response caching | Redis |
| `feature/1.7.3-api-keys` | External API access | Database |
| `feature/1.7.4-monitoring` | APM integration | Monitoring service |

---

## Phase 1.8: Security & Compliance

**Goal**: Secure the platform

### Branch: `phase-1.8-security`

| Feature Branch | Task | Requires |
|----------------|------|----------|
| `feature/1.8.1-input-validation` | Sanitize all inputs | None |
| `feature/1.8.2-encryption` | Encrypt sensitive data | None |
| `feature/1.8.3-security-headers` | Add security headers | None |
| `feature/1.8.4-compliance-logging` | GDPR/audit logs | None |

---

## Getting Started - Immediate Next Steps

### Step 1: Create Phase 1.0 Branch

```bash
git checkout goal-1-foundation
git checkout -b phase-1.0-baseline
```

### Step 2: Start with Ollama Validation

```bash
git checkout -b feature/1.0.1-ollama-validation
# Implement and test
# Create PR to phase-1.0-baseline
```

### Step 3: Progress Through Features

Each feature:
1. Create feature branch
2. Implement
3. Test
4. Create PR
5. Merge to phase branch
6. When phase complete, merge to goal-1-foundation

---

## Current Environment Variables

```bash
# Already working (or can work with these)
MONGODB_URI=mongodb://localhost:27017/primus
OLLAMA_BASE_URL=http://localhost:11434

# Add as you progress
OPENAI_API_KEY=                    # Phase 1.2
ANTHROPIC_API_KEY=                 # Phase 1.2
HF_API_TOKEN=                      # Phase 1.2
AZURE_BLOB_CONNECTION_STRING=      # Phase 1.3
AZURE_AD_CLIENT_ID=                # Phase 1.4
AZURE_AD_CLIENT_SECRET=            # Phase 1.4
AZURE_AD_TENANT_ID=                # Phase 1.4
STRIPE_SECRET_KEY=                 # Phase 1.5
STRIPE_PUBLISHABLE_KEY=            # Phase 1.5
REDIS_URL=                         # Phase 1.7
```

---

## Progress Tracking

| Phase | Status | % Complete |
|-------|--------|------------|
| 1.0 Baseline | Not Started | 0% |
| 1.1 Database | Not Started | 0% |
| 1.2 AI Providers | Not Started | 0% |
| 1.3 Storage | Not Started | 0% |
| 1.4 Auth | Not Started | 0% |
| 1.5 Payments | Not Started | 0% |
| 1.6 Enterprise | Not Started | 0% |
| 1.7 API Gateway | Not Started | 0% |
| 1.8 Security | Not Started | 0% |

---

**Last Updated**: December 2024








