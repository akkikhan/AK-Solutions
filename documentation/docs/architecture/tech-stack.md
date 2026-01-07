---
id: tech-stack
title: Technology Stack
sidebar_label: Tech Stack
---

# Technology Stack

Primus AI Platform is built with a modern, production-ready technology stack chosen for performance, developer experience, and scalability.

## Frontend Technologies

### Core Framework

| Technology | Version | Purpose |
|------------|---------|---------|
| **Next.js** | 16.0 | React framework with App Router |
| **React** | 19.2 | UI component library |
| **TypeScript** | 5.x | Type-safe JavaScript |

### Styling & UI

| Technology | Version | Purpose |
|------------|---------|---------|
| **Tailwind CSS** | 4.x | Utility-first CSS framework |
| **Framer Motion** | 12.x | Animation library |
| **Lucide React** | 0.561 | Icon library |
| **clsx** | 2.x | Conditional classnames |

### State Management

| Technology | Purpose |
|------------|---------|
| **Zustand** | Global state management |
| **React Context** | Component-level state |
| **useState/useReducer** | Local component state |

## Backend Technologies

### API Framework

| Technology | Purpose |
|------------|---------|
| **Next.js API Routes** | RESTful API endpoints |
| **Server Components** | Server-side rendering |
| **Route Handlers** | API route management |

### Authentication

| Technology | Version | Purpose |
|------------|---------|---------|
| **NextAuth.js** | 4.24 | Authentication framework |
| **bcryptjs** | 3.0 | Password hashing |
| **JWT** | - | Token-based auth |

### Database

| Technology | Version | Purpose |
|------------|---------|---------|
| **MongoDB** | 6.0+ | Document database |
| **Mongoose** | 9.0 | MongoDB ODM |

## AI Integration

### Provider SDKs

| Provider | Integration Method | Models |
|----------|-------------------|--------|
| **Ollama** | REST API | Llama2, Mistral, CodeLlama |
| **OpenAI** | Official SDK | GPT-4, DALL-E, Whisper |
| **Anthropic** | Official SDK | Claude 3 (Opus, Sonnet, Haiku) |
| **Google AI** | REST API | Gemini Pro, Gemini Flash |
| **HuggingFace** | REST API | Open-source models |

### AI Capabilities Matrix

| Capability | Ollama | OpenAI | Anthropic | Google |
|------------|--------|--------|-----------|--------|
| Text Generation | ✅ | ✅ | ✅ | ✅ |
| Image Generation | ❌ | ✅ | ❌ | ✅ |
| Voice Synthesis | ❌ | ✅ | ❌ | ❌ |
| Embeddings | ✅ | ✅ | ❌ | ✅ |

## DevOps & Infrastructure

### Development Tools

| Tool | Purpose |
|------|---------|
| **ESLint** | Code linting |
| **TypeScript** | Type checking |
| **PostCSS** | CSS processing |

### Deployment Options

| Platform | Use Case |
|----------|----------|
| **Vercel** | Recommended for production |
| **Docker** | Self-hosted deployments |
| **AWS/GCP/Azure** | Enterprise deployments |

### Containerization

```dockerfile
# Example Dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

## Package Dependencies

### Production Dependencies

```json
{
  "dependencies": {
    "next": "16.0.10",
    "react": "19.2.1",
    "react-dom": "19.2.1",
    "mongoose": "^9.0.2",
    "next-auth": "^4.24.13",
    "zustand": "^5.0.9",
    "framer-motion": "^12.23.26",
    "lucide-react": "^0.561.0",
    "bcryptjs": "^3.0.3",
    "clsx": "^2.1.1",
    "dotenv": "^17.2.3",
    "archiver": "^7.0.1"
  }
}
```

### Development Dependencies

```json
{
  "devDependencies": {
    "@types/node": "^20",
    "@types/react": "^19",
    "@types/react-dom": "^19",
    "@types/bcryptjs": "^2.4.6",
    "typescript": "^5",
    "eslint": "^9",
    "eslint-config-next": "16.0.10",
    "tailwindcss": "^4",
    "@tailwindcss/postcss": "^4"
  }
}
```

## Version Compatibility

| Component | Minimum | Recommended |
|-----------|---------|-------------|
| Node.js | 18.0 | 20.x LTS |
| npm | 9.0 | 10.x |
| MongoDB | 6.0 | 7.x |
| Browser | Chrome 90+ | Latest |

## Why These Technologies?

### Next.js 16
- App Router for modern React patterns
- Server Components for performance
- Built-in API routes
- Excellent DX and deployment options

### MongoDB
- Flexible document model for AI data
- Easy scaling with Atlas
- Great Mongoose integration
- JSON-native storage

### Zustand
- Minimal boilerplate
- TypeScript-first
- No provider wrapping needed
- Excellent performance

### Tailwind CSS v4
- Utility-first approach
- Smaller bundle size
- Dark mode built-in
- Rapid prototyping
