---
id: overview
title: Architecture Overview
sidebar_label: Overview
---

# Architecture Overview

The Primus AI Platform follows a modern, scalable architecture designed for enterprise deployments while remaining simple enough for individual developers.

## High-Level Architecture

```
┌──────────────────────────────────────────────────────────────────────┐
│                           CLIENT LAYER                                │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐  ┌────────────┐     │
│  │   Web UI   │  │ Mobile App │  │    CLI     │  │ Third-party│     │
│  │ (Next.js)  │  │  (React    │  │   Tools    │  │    Apps    │     │
│  │            │  │   Native)  │  │            │  │            │     │
│  └─────┬──────┘  └─────┬──────┘  └─────┬──────┘  └─────┬──────┘     │
└────────┼───────────────┼───────────────┼───────────────┼────────────┘
         │               │               │               │
         └───────────────┴───────┬───────┴───────────────┘
                                 │
                                 ▼
┌──────────────────────────────────────────────────────────────────────┐
│                           API GATEWAY                                 │
│  ┌────────────────────────────────────────────────────────────────┐  │
│  │                    Next.js API Routes                           │  │
│  │  • Authentication    • Rate Limiting    • Request Validation    │  │
│  │  • CORS             • Logging          • Error Handling         │  │
│  └────────────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────────────┘
                                 │
                                 ▼
┌──────────────────────────────────────────────────────────────────────┐
│                         SERVICE LAYER                                 │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐               │
│  │     Auth     │  │   AI Router  │  │   Storage    │               │
│  │   Service    │  │   Service    │  │   Service    │               │
│  └──────────────┘  └──────────────┘  └──────────────┘               │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐               │
│  │   Payment    │  │   Workflow   │  │    Plugin    │               │
│  │   Service    │  │   Service    │  │   Service    │               │
│  └──────────────┘  └──────────────┘  └──────────────┘               │
└──────────────────────────────────────────────────────────────────────┘
                                 │
                                 ▼
┌──────────────────────────────────────────────────────────────────────┐
│                      AI PROVIDER LAYER                                │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐  │
│  │  Ollama  │ │  OpenAI  │ │Anthropic │ │Google AI │ │   Mock   │  │
│  │ (Local)  │ │          │ │ (Claude) │ │ (Gemini) │ │          │  │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘ └──────────┘  │
└──────────────────────────────────────────────────────────────────────┘
                                 │
                                 ▼
┌──────────────────────────────────────────────────────────────────────┐
│                        DATA LAYER                                     │
│  ┌──────────────────────────┐  ┌──────────────────────────┐         │
│  │        MongoDB           │  │      File Storage        │         │
│  │  • Users  • Messages     │  │  • Uploads               │         │
│  │  • Convos • API Keys     │  │  • Generated Files       │         │
│  └──────────────────────────┘  └──────────────────────────┘         │
└──────────────────────────────────────────────────────────────────────┘
```

## Core Components

### 1. Frontend (Presentation Layer)

The frontend is built with Next.js 16 using the App Router:

| Component | Technology | Purpose |
|-----------|------------|---------|
| UI Framework | React 19 | Component rendering |
| Styling | Tailwind CSS v4 | Utility-first CSS |
| State | Zustand | Global state management |
| Animations | Framer Motion | UI animations |
| Icons | Lucide React | Icon library |

### 2. Backend (API Layer)

Next.js API Routes handle all server-side logic:

```typescript
// Example API Route Structure
app/api/
├── auth/           # Authentication endpoints
├── generate/       # AI generation endpoints
│   ├── text/       # Text generation
│   ├── image/      # Image generation
│   ├── voice/      # Voice synthesis
│   └── video/      # Video generation
├── conversations/  # Chat history
├── models/         # AI model management
└── files/          # File handling
```


### 3. AI Provider Router

The AI Provider Router is the heart of the platform, managing multiple AI providers with automatic fallback:

```typescript
// Provider priority order
const providers = [
  OllamaProvider,     // Local first (no cost, private)
  OpenAIProvider,     // Then OpenAI
  AnthropicProvider,  // Then Anthropic
  GoogleAIProvider,   // Then Google
  MockProvider,       // Fallback for testing
];
```

**Key Features:**
- **Automatic Fallback**: If one provider fails, automatically tries the next
- **Provider Status Caching**: Caches provider availability for 60 seconds
- **Capability-Based Routing**: Routes requests to providers based on their capabilities
- **Mock Mode**: Always-available mock provider for testing

### 4. Data Layer

**MongoDB Collections:**

| Collection | Purpose | Key Fields |
|------------|---------|------------|
| `users` | User accounts | email, credits, role |
| `conversations` | Chat sessions | userId, toolId, title |
| `messages` | Chat messages | conversationId, role, content |
| `apikeys` | API key management | key, userId, permissions |
| `teams` | Team/org management | name, members, owner |

## Data Flow

### Text Generation Flow

```
User Input → API Route → AI Router → Provider → Response → Stream to Client
     │           │            │           │          │
     │           │            │           │          └─► Store in Messages
     │           │            │           └─► Generate with AI Model
     │           │            └─► Select best available provider
     │           └─► Validate request, check credits
     └─► Submit prompt via UI
```

### Authentication Flow

```
Login Request → NextAuth → Credentials/OAuth → Session → Protected Routes
       │            │              │              │            │
       │            │              │              │            └─► Access granted
       │            │              │              └─► JWT token stored
       │            │              └─► Verify credentials
       │            └─► Handle auth strategy
       └─► User submits credentials
```

## Security Architecture

### Authentication
- **NextAuth.js** for session management
- JWT tokens for API authentication
- Credentials + OAuth provider support

### Authorization
- Role-based access control (RBAC)
- API key permissions
- Route-level protection

### Data Protection
- Password hashing with bcrypt
- Environment variable secrets
- CORS configuration

## Scalability Considerations

| Aspect | Current | Scalable Path |
|--------|---------|---------------|
| Compute | Single Next.js instance | Vercel/AWS Lambda |
| Database | Single MongoDB | MongoDB Atlas cluster |
| AI Providers | Direct API calls | Queue-based processing |
| File Storage | Local filesystem | S3/Azure Blob |
| Caching | In-memory | Redis cluster |

## Next Steps

- [Tech Stack Details](/docs/architecture/tech-stack)
- [Project Structure](/docs/architecture/project-structure)
- [AI Providers Deep Dive](/docs/architecture/ai-providers)
