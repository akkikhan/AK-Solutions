---
id: project-structure
title: Project Structure
sidebar_label: Project Structure
---

# Project Structure

Understanding the project structure is essential for navigating and extending the Primus AI Platform.

## Root Directory

```
primus-solution/
├── primus-ai-platform/     # Main application
├── documentation/          # Docusaurus documentation
├── docs/                   # Legacy markdown docs
├── scripts/                # Utility scripts
├── _test-results/          # Test output files
├── docker-compose.yml      # Docker configuration
└── *.md                    # Project reports
```

## Main Application Structure

```
primus-ai-platform/
├── app/                    # Next.js App Router
│   ├── (auth)/            # Authentication routes
│   ├── (dashboard)/       # Dashboard routes
│   ├── api/               # API endpoints
│   ├── tools/             # AI tool pages
│   ├── about/             # About page
│   ├── docs/              # Docs page
│   ├── pricing/           # Pricing page
│   ├── layout.tsx         # Root layout
│   ├── page.tsx           # Landing page
│   └── globals.css        # Global styles
├── components/            # React components
├── lib/                   # Core libraries
├── public/                # Static assets
├── scripts/               # App-specific scripts
├── samples/               # Sample outputs
└── types/                 # TypeScript declarations
```

## App Directory (Next.js App Router)

### Route Groups

Route groups organize pages without affecting the URL structure:

```
app/
├── (auth)/                 # Authentication group
│   ├── login/
│   │   └── page.tsx       # /login
│   └── register/
│       └── page.tsx       # /register
│
├── (dashboard)/            # Dashboard group
│   ├── layout.tsx         # Shared dashboard layout
│   ├── dashboard/
│   │   └── page.tsx       # /dashboard
│   ├── admin/
│   │   └── page.tsx       # /admin
│   ├── api-keys/
│   │   └── page.tsx       # /api-keys
│   ├── profile/
│   │   └── page.tsx       # /profile
│   ├── credits/
│   │   └── page.tsx       # /credits
│   └── settings/
│       └── page.tsx       # /settings
│
└── tools/                  # AI tools (public)
    ├── layout.tsx         # Shared tools layout
    ├── text-generator/
    │   └── page.tsx       # /tools/text-generator
    ├── image-generator/
    │   └── page.tsx       # /tools/image-generator
    └── [slug]/
        └── page.tsx       # Dynamic tool routes
```

### API Routes

All API endpoints are under `app/api/`:

```
app/api/
├── auth/                   # Authentication
│   ├── [...nextauth]/     # NextAuth handler
│   ├── login/             # Custom login
│   ├── register/          # User registration
│   ├── logout/            # Logout handler
│   └── me/                # Current user
│
├── generate/               # AI Generation
│   ├── text/              # Text generation
│   ├── image/             # Image generation
│   ├── voice/             # Voice synthesis
│   ├── video/             # Video generation
│   └── chat/              # Chat completion
│
├── conversations/          # Chat Management
│   ├── route.ts           # List/create conversations
│   └── [id]/              # Single conversation
│
├── models/                 # AI Models
│   ├── route.ts           # List models
│   ├── status/            # Provider status
│   └── [modelId]/         # Model details
│
├── files/                  # File Management
│   ├── upload/            # File upload
│   ├── list/              # List files
│   └── [fileId]/          # File operations
│
├── ollama/                 # Ollama Integration
│   ├── chat/              # Chat with Ollama
│   ├── generate/          # Generate with Ollama
│   └── models/            # List Ollama models
│
├── payments/               # Payment System
│   ├── checkout/          # Stripe checkout
│   ├── credits/           # Credit management
│   └── webhook/           # Payment webhooks
│
├── teams/                  # Team Management
│   ├── route.ts           # List/create teams
│   └── [teamId]/          # Team operations
│
└── health/                 # Health Check
    └── route.ts           # API health status
```


## Components Directory

```
components/
├── ui/                     # Base UI components
│   ├── button.tsx
│   ├── input.tsx
│   ├── card.tsx
│   ├── modal.tsx
│   └── ...
│
├── layout/                 # Layout components
│   ├── navbar.tsx
│   ├── sidebar.tsx
│   ├── footer.tsx
│   └── dashboard-layout.tsx
│
├── features/               # Feature-specific components
│   ├── chat/
│   ├── generation/
│   └── dashboard/
│
├── preview/                # Preview components
│   └── ...
│
└── providers/              # Context providers
    └── theme-provider.tsx
```

## Lib Directory

```
lib/
├── ai/                     # AI abstractions
│   ├── factory.ts         # Provider factory
│   ├── types.ts           # AI types
│   └── providers/
│       └── ollama.ts      # Ollama provider
│
├── auth/                   # Authentication
│   ├── oauth.ts           # OAuth configuration
│   └── index.ts
│
├── db/                     # Database
│   ├── connect.ts         # MongoDB connection
│   └── models.ts          # Mongoose models
│
├── models/                 # Data models
│   ├── User.ts
│   ├── Agent.ts
│   ├── App.ts
│   ├── Team.ts
│   ├── Invitation.ts
│   └── AuditLog.ts
│
├── services/               # Business logic
│   ├── ai-provider.ts     # AI provider router
│   ├── auth-service.ts    # Authentication
│   ├── api-key-service.ts # API key management
│   ├── storage-service.ts # File storage
│   ├── payment-service.ts # Payments
│   ├── workflow-service.ts# Workflows
│   ├── ollama.ts          # Ollama service
│   └── ...
│
├── store/                  # Zustand stores
│   ├── auth-store.ts      # Auth state
│   └── index.ts
│
├── types/                  # TypeScript types
│   ├── index.ts
│   └── api-key.ts
│
├── utils/                  # Utility functions
│   ├── cn.ts              # Class name helper
│   ├── logger.ts          # Logging
│   ├── security.ts        # Security helpers
│   └── validation.ts      # Validation helpers
│
├── hooks/                  # React hooks
│   └── use-toast.ts
│
└── mock-data/              # Mock data
    ├── apps.ts
    ├── users.ts
    ├── pricing.ts
    └── api-products.ts
```

## Key Files

### Configuration Files

| File | Purpose |
|------|---------|
| `package.json` | Dependencies and scripts |
| `tsconfig.json` | TypeScript configuration |
| `tailwind.config.ts` | Tailwind CSS configuration |
| `next.config.ts` | Next.js configuration |
| `postcss.config.mjs` | PostCSS configuration |
| `.env.local` | Environment variables |
| `middleware.ts` | Next.js middleware |

### Entry Points

| File | Purpose |
|------|---------|
| `app/layout.tsx` | Root layout with providers |
| `app/page.tsx` | Landing page |
| `lib/db/connect.ts` | Database connection |
| `lib/services/ai-provider.ts` | AI router singleton |

## Naming Conventions

| Type | Convention | Example |
|------|------------|---------|
| Components | PascalCase | `UserProfile.tsx` |
| Pages | lowercase | `page.tsx` |
| API Routes | lowercase | `route.ts` |
| Services | kebab-case | `auth-service.ts` |
| Types | PascalCase | `User.ts` |
| Utils | kebab-case | `cn.ts` |
| Hooks | camelCase with use | `use-toast.ts` |
