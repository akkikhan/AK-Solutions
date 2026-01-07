---
id: authentication
title: Authentication Guide
sidebar_label: Authentication
---

# Authentication Guide

## Overview

Primus AI Platform uses NextAuth.js for authentication, supporting both credentials and OAuth providers.

## Authentication Methods

### 1. Credentials (Email/Password)

Default method for user registration and login.

```typescript
// Register
POST /api/auth/register
{ "name": "...", "email": "...", "password": "..." }

// Login
POST /api/auth/login
{ "email": "...", "password": "..." }
```

### 2. OAuth Providers

Configure in `.env.local`:

```env
# Google
GOOGLE_CLIENT_ID=your-client-id
GOOGLE_CLIENT_SECRET=your-client-secret

# GitHub
GITHUB_CLIENT_ID=your-client-id
GITHUB_CLIENT_SECRET=your-client-secret
```

## API Key Authentication

For programmatic access:

```bash
curl -X POST /api/generate/text \
  -H "Authorization: Bearer YOUR_API_KEY"
```

### Creating API Keys

1. Go to Dashboard → API Keys
2. Click "Create New Key"
3. Set permissions and expiry
4. Copy and store securely

## Session Management

Sessions are managed via JWT tokens stored in cookies.

```typescript
// Check session (client-side)
import { useSession } from 'next-auth/react';

const { data: session, status } = useSession();

// Check session (server-side)
import { getServerSession } from 'next-auth';

const session = await getServerSession(authOptions);
```

## Protected Routes

### Client-side Protection

```typescript
// Use middleware or component-level check
if (!session) {
  redirect('/login');
}
```

### API Route Protection

```typescript
export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  
  if (!session) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }
  
  // Continue with authenticated request
}
```
