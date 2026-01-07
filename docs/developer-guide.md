# Developer Guide - Primus AI Platform

Technical documentation for developers integrating with or contributing to Primus AI Platform.

---

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Project Structure](#project-structure)
3. [Development Setup](#development-setup)
4. [Core Concepts](#core-concepts)
5. [API Integration](#api-integration)
6. [Authentication](#authentication)
7. [AI Provider System](#ai-provider-system)
8. [State Management](#state-management)
9. [Database Schema](#database-schema)
10. [Building New Tools](#building-new-tools)
11. [Testing](#testing)
12. [Deployment](#deployment)

---

## Architecture Overview

Primus AI Platform follows a modern full-stack architecture:

```
┌─────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                          │
│  ┌─────────────────────────────────────────────────────┐    │
│  │           Next.js 16 (App Router)                    │    │
│  │  - React 19 Components                               │    │
│  │  - Server & Client Components                        │    │
│  │  - Tailwind CSS v4 Styling                          │    │
│  │  - Zustand State Management                          │    │
│  └─────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                        API LAYER                             │
│  ┌─────────────────────────────────────────────────────┐    │
│  │           Next.js API Routes                         │    │
│  │  - RESTful endpoints                                 │    │
│  │  - Authentication middleware                         │    │
│  │  - Rate limiting                                     │    │
│  │  - Request validation                                │    │
│  └─────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                      SERVICE LAYER                           │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐       │
│  │ AI Provider  │  │    Auth      │  │   API Key    │       │
│  │   Router     │  │   Service    │  │   Service    │       │
│  └──────────────┘  └──────────────┘  └──────────────┘       │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐       │
│  │   Payment    │  │   Storage    │  │   Plugin     │       │
│  │   Service    │  │   Service    │  │   Service    │       │
│  └──────────────┘  └──────────────┘  └──────────────┘       │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                      DATA LAYER                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐       │
│  │   MongoDB    │  │    Ollama    │  │  External    │       │
│  │  (Mongoose)  │  │   (Local)    │  │     APIs     │       │
│  └──────────────┘  └──────────────┘  └──────────────┘       │
└─────────────────────────────────────────────────────────────┘
```

### Key Architectural Decisions

1. **Next.js App Router**: Modern file-based routing with server components
2. **Multi-Provider AI**: Abstraction layer supporting multiple AI backends
3. **Credit-Based System**: Flexible usage tracking and billing
4. **API Key Authentication**: Secure programmatic access

---

## Project Structure

```
primus-ai-platform/
├── app/                          # Next.js App Router pages
│   ├── (auth)/                   # Authentication pages
│   │   ├── login/
│   │   └── register/
│   ├── (dashboard)/              # Protected dashboard pages
│   │   ├── admin/
│   │   ├── api-keys/
│   │   ├── credits/
│   │   ├── dashboard/
│   │   ├── profile/
│   │   └── settings/
│   ├── api/                      # API routes
│   │   ├── auth/                 # Authentication endpoints
│   │   ├── generate/             # AI generation endpoints
│   │   ├── models/               # Model management
│   │   ├── files/                # File handling
│   │   ├── payments/             # Payment processing
│   │   └── ...
│   ├── tools/                    # AI tool pages
│   │   ├── text-generator/
│   │   ├── image-generator/
│   │   ├── voice-generator/
│   │   └── ...
│   ├── layout.tsx                # Root layout
│   └── page.tsx                  # Landing page
│
├── components/                   # React components
│   ├── features/                 # Feature-specific components
│   ├── layout/                   # Layout components
│   ├── preview/                  # Preview components
│   ├── providers/                # Context providers
│   └── ui/                       # UI component library
│
├── lib/                          # Utilities and services
│   ├── ai/                       # AI provider implementations
│   ├── auth/                     # Authentication utilities
│   ├── db/                       # Database models and connection
│   ├── hooks/                    # Custom React hooks
│   ├── mock-data/                # Development mock data
│   ├── models/                   # Mongoose models
│   ├── services/                 # Business logic services
│   ├── store/                    # Zustand stores
│   ├── types/                    # TypeScript types
│   └── utils/                    # Utility functions
│
├── public/                       # Static assets
├── scripts/                      # Build and utility scripts
├── types/                        # Global type definitions
└── docs/                         # Documentation
```


---

## Development Setup

### Prerequisites

```bash
# Required
node --version  # v18.0.0 or higher
npm --version   # v9.0.0 or higher

# Optional but recommended
docker --version  # For containerized services
```

### Installation

```bash
# Clone repository
git clone <repository-url>
cd primus-solution/primus-ai-platform

# Install dependencies
npm install

# Copy environment template
cp .env.example .env.local

# Start development server
npm run dev
```

### Environment Variables

```env
# Application
NEXT_PUBLIC_APP_URL=http://localhost:3000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/primus-ai

# Authentication
NEXTAUTH_SECRET=your-32-char-secret-key
NEXTAUTH_URL=http://localhost:3000

# AI Providers
OLLAMA_BASE_URL=http://localhost:11434
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...
GOOGLE_AI_API_KEY=...
HUGGINGFACE_API_KEY=hf_...

# Storage
UPLOAD_DIR=./public/uploads
MAX_FILE_SIZE=10485760

# Rate Limiting
RATE_LIMIT_WINDOW=60000
RATE_LIMIT_MAX=100
```

### Available Scripts

```bash
npm run dev        # Start development server
npm run build      # Build for production
npm run start      # Start production server
npm run lint       # Run ESLint
npm run test       # Run tests
npm run db:seed    # Seed database with mock data
```

---

## Core Concepts

### 1. Server vs Client Components

Next.js App Router uses React Server Components by default:

```typescript
// Server Component (default) - can access DB directly
async function ServerComponent() {
  const data = await db.query('...');
  return <div>{data}</div>;
}

// Client Component - for interactivity
'use client';
function ClientComponent() {
  const [state, setState] = useState();
  return <button onClick={() => setState(...)}>Click</button>;
}
```

### 2. API Routes

All API routes are in `app/api/`:

```typescript
// app/api/example/route.ts
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  return NextResponse.json({ message: 'Hello' });
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  // Process request
  return NextResponse.json({ success: true, data: body });
}
```

### 3. Route Groups

Parentheses in folder names create route groups without affecting URL:

```
app/
├── (auth)/           # /login, /register
│   ├── login/
│   └── register/
├── (dashboard)/      # /dashboard, /settings
│   ├── dashboard/
│   └── settings/
└── page.tsx          # /
```

---

## AI Provider System

The AI Provider Router manages multiple AI backends with automatic fallback.

### Provider Architecture

```typescript
// lib/services/ai-provider.ts

// Available providers
type ProviderName = 
  | 'ollama'      // Local AI (default)
  | 'openai'      // OpenAI API
  | 'anthropic'   // Anthropic Claude
  | 'google'      // Google AI
  | 'mock';       // Development fallback

// Provider capabilities
interface AIProvider {
  name: ProviderName;
  capabilities: ('text' | 'image' | 'voice' | 'video')[];
  isConfigured(): boolean;
  isAvailable(): Promise<boolean>;
  generateText(prompt: string, options?: TextOptions): Promise<string>;
  chat(messages: ChatMessage[], options?: ChatOptions): Promise<string>;
  generateImage?(prompt: string, options?: ImageOptions): Promise<ImageResult>;
}
```


### Using the AI Router

```typescript
import { aiRouter, generateText, chat, generateImage } from '@/lib/services/ai-provider';

// Generate text (automatic provider selection)
const textResult = await generateText('Write a poem about AI');
console.log(textResult.content);
console.log(textResult.provider); // e.g., 'ollama'

// Chat conversation
const chatResult = await chat([
  { role: 'system', content: 'You are a helpful assistant.' },
  { role: 'user', content: 'Hello!' }
]);

// Generate image
const imageResult = await generateImage('A sunset over mountains', {
  width: 1024,
  height: 1024,
  style: 'photorealistic'
});

// Get provider status
const statuses = await aiRouter.getProviderStatuses();
```

### Adding a New Provider

```typescript
// lib/services/providers/my-provider.ts
class MyProvider implements AIProvider {
  name: ProviderName = 'my-provider';
  capabilities = ['text', 'image'];
  
  isConfigured(): boolean {
    return !!process.env.MY_PROVIDER_API_KEY;
  }
  
  async isAvailable(): Promise<boolean> {
    // Check API health
    return true;
  }
  
  async generateText(prompt: string): Promise<string> {
    // Implementation
    return 'Generated text';
  }
  
  async chat(messages: ChatMessage[]): Promise<string> {
    // Implementation
    return 'Chat response';
  }
}
```

---

## State Management

Primus uses Zustand for lightweight state management.

### Auth Store

```typescript
// lib/store/auth-store.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  updateCredits: (amount: number) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      
      login: async (email, password) => {
        // API call
        const user = await authenticate(email, password);
        if (user) {
          set({ user, isAuthenticated: true });
          return true;
        }
        return false;
      },
      
      logout: () => {
        set({ user: null, isAuthenticated: false });
      },
      
      updateCredits: (amount) => {
        const { user } = get();
        if (user) {
          set({ user: { ...user, credits: user.credits + amount } });
        }
      },
    }),
    { name: 'primus-auth-storage' }
  )
);
```

### Using Stores in Components

```typescript
'use client';
import { useAuthStore } from '@/lib/store/auth-store';

function MyComponent() {
  const { user, isAuthenticated, logout } = useAuthStore();
  
  if (!isAuthenticated) {
    return <LoginPrompt />;
  }
  
  return (
    <div>
      <p>Welcome, {user.name}!</p>
      <p>Credits: {user.credits}</p>
      <button onClick={logout}>Logout</button>
    </div>
  );
}
```

---

## Database Schema

### User Model

```typescript
// lib/models/User.ts
interface IUser extends Document {
  email: string;
  name: string;
  password?: string;      // Optional for OAuth users
  image?: string;
  credits: number;
  provider?: string;      // 'credentials' | 'google' | 'azure'
  role: 'user' | 'admin';
  plan: 'free' | 'starter' | 'professional' | 'enterprise';
  createdAt: Date;
  updatedAt: Date;
}
```

### Conversation Model

```typescript
// lib/db/models.ts
interface IConversation extends Document {
  userId: string;
  title: string;
  toolId: string;         // e.g., 'text-generator'
  summary?: string;
  metadata?: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}
```

### Message Model

```typescript
interface IMessage extends Document {
  conversationId: ObjectId;
  role: 'user' | 'assistant' | 'system';
  content: string;
  modelName?: string;
  tokens?: number;
  metadata?: Record<string, unknown>;
  createdAt: Date;
}
```

---

## Building New Tools

### Step 1: Define Tool Metadata

```typescript
// lib/mock-data/apps.ts
{
  id: 'app-my-tool',
  name: 'My Tool',
  slug: 'my-tool',
  description: 'Description of my tool',
  shortDescription: 'Short description',
  icon: 'Wand2',
  category: 'text',
  features: ['Feature 1', 'Feature 2'],
  creditCost: 2,
  status: 'active',
}
```


### Step 2: Create Tool Page

```typescript
// app/tools/my-tool/page.tsx
import { getAppBySlug } from '@/lib/mock-data/apps';
import { UniversalToolInterface } from '@/components/features/UniversalToolInterface';

export default function MyToolPage() {
  const app = getAppBySlug('my-tool');
  
  if (!app) {
    return <div>Tool not found</div>;
  }
  
  return (
    <div className="container mx-auto py-8">
      <h1 className="text-3xl font-bold mb-6">{app.name}</h1>
      <p className="text-slate-400 mb-8">{app.description}</p>
      <UniversalToolInterface app={app} />
    </div>
  );
}
```

### Step 3: Create Custom Interface (Optional)

```typescript
// components/tools/MyToolInterface.tsx
'use client';
import { useState } from 'react';
import { useAuthStore } from '@/lib/store/auth-store';

export function MyToolInterface({ app }) {
  const [input, setInput] = useState('');
  const [result, setResult] = useState('');
  const { user, updateCredits } = useAuthStore();

  const handleGenerate = async () => {
    if (user.credits < app.creditCost) {
      alert('Insufficient credits');
      return;
    }

    const response = await fetch('/api/my-tool', {
      method: 'POST',
      body: JSON.stringify({ input }),
    });
    
    const data = await response.json();
    setResult(data.result);
    updateCredits(-app.creditCost);
  };

  return (
    <div>
      <textarea value={input} onChange={(e) => setInput(e.target.value)} />
      <button onClick={handleGenerate}>Generate</button>
      <div>{result}</div>
    </div>
  );
}
```

### Step 4: Create API Endpoint

```typescript
// app/api/my-tool/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { generateText } from '@/lib/services/ai-provider';

export async function POST(request: NextRequest) {
  try {
    const { input } = await request.json();
    
    // Validation
    if (!input) {
      return NextResponse.json(
        { success: false, error: 'Input required' },
        { status: 400 }
      );
    }
    
    // Generate with AI
    const result = await generateText(input, {
      systemPrompt: 'You are a helpful assistant.',
    });
    
    return NextResponse.json({
      success: true,
      result: result.content,
      provider: result.provider,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
```

---

## Testing

### Running Tests

```bash
# Run all tests
npm run test

# Run specific test file
npm run test -- path/to/test.spec.ts

# Run with coverage
npm run test:coverage
```

### Writing Tests

```typescript
// __tests__/api/generate.test.ts
import { POST } from '@/app/api/generate/text/route';

describe('Text Generation API', () => {
  it('should generate text successfully', async () => {
    const request = new Request('http://localhost:3000/api/generate/text', {
      method: 'POST',
      body: JSON.stringify({ prompt: 'Hello' }),
    });
    
    const response = await POST(request);
    const data = await response.json();
    
    expect(data.success).toBe(true);
    expect(data.content).toBeDefined();
  });
});
```

---

## Deployment

### Build for Production

```bash
npm run build
npm run start
```

### Docker Deployment

```dockerfile
# Dockerfile
FROM node:18-alpine

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build

EXPOSE 3000
CMD ["npm", "start"]
```

```yaml
# docker-compose.yml
version: '3.8'
services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - MONGODB_URI=mongodb://mongo:27017/primus
    depends_on:
      - mongo
  
  mongo:
    image: mongo:7
    volumes:
      - mongo-data:/data/db

volumes:
  mongo-data:
```

### Environment Variables for Production

```env
NODE_ENV=production
NEXT_PUBLIC_APP_URL=https://yourdomain.com
MONGODB_URI=mongodb+srv://...
NEXTAUTH_SECRET=strong-production-secret
```

---

**Next**: [API Reference →](./api-reference.md)
