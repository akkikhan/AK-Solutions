---
id: developer-guide
title: Developer Guide
sidebar_label: Developer Guide
---

# Developer Guide

This guide covers extending and customizing the Primus AI Platform.

## Development Setup

### Prerequisites
- Node.js 18+
- MongoDB 6+
- Git

### Local Development

```bash
# Clone repository
git clone https://github.com/primus-solutions/primus-ai-platform.git
cd primus-solution/primus-ai-platform

# Install dependencies
npm install

# Set up environment
cp .env.example .env.local

# Start development server
npm run dev
```

## Project Architecture

### Key Directories

```
primus-ai-platform/
├── app/          # Next.js pages and API routes
├── components/   # React components
├── lib/          # Business logic and utilities
│   ├── services/ # Core services
│   ├── models/   # Data models
│   └── utils/    # Helper functions
└── public/       # Static assets
```

## Adding a New Tool

### 1. Create the Page

```typescript
// app/tools/my-tool/page.tsx
export default function MyToolPage() {
  return (
    <div>
      <h1>My New Tool</h1>
      {/* Tool UI */}
    </div>
  );
}
```

### 2. Create the API Route

```typescript
// app/api/tools/my-tool/route.ts
export async function POST(request: Request) {
  const { input } = await request.json();
  
  // Process with AI
  const result = await generateText(input);
  
  return Response.json({ result });
}
```

### 3. Add to Navigation

Update the tools menu in the sidebar component.

## Adding an AI Provider

### 1. Create Provider Class

```typescript
// lib/services/providers/my-provider.ts
class MyProvider implements AIProvider {
  name: ProviderName = 'myprovider';
  capabilities = ['text'];
  
  async generateText(prompt: string): Promise<string> {
    // Implementation
  }
}
```

### 2. Register in Router

```typescript
// lib/services/ai-provider.ts
this.providers = [
  new OllamaProvider(),
  new MyProvider(),  // Add here
  new MockProvider(),
];
```

## Database Models

### Creating a New Model

```typescript
// lib/models/MyModel.ts
import mongoose, { Schema, Document } from 'mongoose';

export interface IMyModel extends Document {
  name: string;
  createdAt: Date;
}

const MyModelSchema = new Schema({
  name: { type: String, required: true },
}, { timestamps: true });

export const MyModel = mongoose.models.MyModel || 
  mongoose.model('MyModel', MyModelSchema);
```

## Testing

```bash
# Run linter
npm run lint

# Type check
npx tsc --noEmit

# Build for production
npm run build
```

## Best Practices

1. **Type everything** - Use TypeScript strictly
2. **Handle errors** - Always catch and handle errors
3. **Validate input** - Validate all user input
4. **Log appropriately** - Use the logger utility
5. **Follow patterns** - Match existing code style

## Common Tasks

### Adding Environment Variables

1. Add to `.env.local`
2. Update `.env.example`
3. Access via `process.env.VARIABLE_NAME`

### Creating API Endpoints

1. Create route in `app/api/`
2. Export HTTP method handlers
3. Add authentication if needed
4. Document in API reference
