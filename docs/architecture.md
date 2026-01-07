# Architecture - Primus AI Platform

Detailed system architecture and design documentation.

---

## Table of Contents

1. [System Overview](#system-overview)
2. [Frontend Architecture](#frontend-architecture)
3. [Backend Architecture](#backend-architecture)
4. [AI Provider Architecture](#ai-provider-architecture)
5. [Data Architecture](#data-architecture)
6. [Security Architecture](#security-architecture)
7. [Infrastructure](#infrastructure)
8. [Scalability](#scalability)

---

## System Overview

Primus AI Platform is built on a modern, scalable architecture designed for:

- **Performance**: Fast response times with efficient caching
- **Scalability**: Horizontal scaling capability
- **Reliability**: Fault tolerance with fallback providers
- **Security**: Enterprise-grade authentication and authorization
- **Maintainability**: Clean code structure and modular design

### High-Level Architecture

```
                                    ┌─────────────────┐
                                    │    CDN/Edge     │
                                    │   (Cloudflare)  │
                                    └────────┬────────┘
                                             │
                                    ┌────────▼────────┐
                                    │   Load Balancer │
                                    │    (nginx/ALB)  │
                                    └────────┬────────┘
                                             │
              ┌──────────────────────────────┼──────────────────────────────┐
              │                              │                              │
     ┌────────▼────────┐          ┌─────────▼─────────┐          ┌────────▼────────┐
     │   Web Server    │          │   Web Server      │          │   Web Server    │
     │   (Next.js)     │          │   (Next.js)       │          │   (Next.js)     │
     │   Instance 1    │          │   Instance 2      │          │   Instance N    │
     └────────┬────────┘          └─────────┬─────────┘          └────────┬────────┘
              │                              │                              │
              └──────────────────────────────┼──────────────────────────────┘
                                             │
                          ┌──────────────────┼──────────────────┐
                          │                  │                  │
               ┌──────────▼────────┐  ┌──────▼──────┐  ┌───────▼───────┐
               │     MongoDB       │  │    Redis    │  │    Storage    │
               │   (Database)      │  │   (Cache)   │  │  (S3/Blob)    │
               └───────────────────┘  └─────────────┘  └───────────────┘
                                             │
                          ┌──────────────────┼──────────────────┐
                          │                  │                  │
               ┌──────────▼────────┐  ┌──────▼──────┐  ┌───────▼───────┐
               │     Ollama        │  │   OpenAI    │  │   Anthropic   │
               │   (Local AI)      │  │    API      │  │     API       │
               └───────────────────┘  └─────────────┘  └───────────────┘
```

---

## Frontend Architecture

### Technology Stack

| Component | Technology | Purpose |
|-----------|------------|---------|
| Framework | Next.js 16 | Server-side rendering, routing |
| UI Library | React 19 | Component-based UI |
| Language | TypeScript | Type safety |
| Styling | Tailwind CSS v4 | Utility-first CSS |
| State | Zustand | Global state management |
| Animations | Framer Motion | Smooth transitions |
| Icons | Lucide React | Consistent iconography |

### Component Architecture

```
components/
├── ui/                    # Atomic UI components
│   ├── Button.tsx         # Buttons, variants
│   ├── Card.tsx           # Card containers
│   ├── Input.tsx          # Form inputs
│   └── ...
├── features/              # Feature components
│   ├── HeroSection.tsx    # Landing page hero
│   ├── UniversalToolInterface.tsx  # Tool interface
│   └── ...
├── layout/                # Layout components
│   ├── Navbar.tsx         # Navigation bar
│   ├── Footer.tsx         # Page footer
│   └── DashboardLayout.tsx
└── providers/             # Context providers
    └── SessionProvider.tsx
```

### State Management

```typescript
// Zustand store pattern
const useStore = create((set, get) => ({
  // State
  data: null,
  loading: false,
  
  // Actions
  fetchData: async () => {
    set({ loading: true });
    const data = await api.getData();
    set({ data, loading: false });
  },
  
  // Computed (using get)
  getFilteredData: () => {
    const { data } = get();
    return data?.filter(/* ... */);
  },
}));
```

---

## Backend Architecture

### API Layer Design

```typescript
// Route Handler Pattern
// app/api/[resource]/route.ts

import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    // 1. Authentication
    const user = await authenticate(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    // 2. Validation
    const params = validateParams(request);
    
    // 3. Business Logic
    const result = await service.process(params);
    
    // 4. Response
    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    return handleError(error);
  }
}
```
