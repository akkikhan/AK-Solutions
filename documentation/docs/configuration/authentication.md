---
id: authentication
title: Authentication Configuration
sidebar_label: Authentication
---

# Authentication Configuration

## NextAuth.js Setup

### Required Environment Variables

```env
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key-at-least-32-characters
```

### Generate Secret

```bash
openssl rand -base64 32
```

## OAuth Providers

### Google OAuth

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project
3. Enable Google+ API
4. Create OAuth credentials
5. Add authorized redirect URI: `https://your-domain.com/api/auth/callback/google`

```env
GOOGLE_CLIENT_ID=your-client-id
GOOGLE_CLIENT_SECRET=your-client-secret
```

### GitHub OAuth

1. Go to GitHub Settings → Developer Settings
2. Create new OAuth App
3. Set callback URL: `https://your-domain.com/api/auth/callback/github`

```env
GITHUB_CLIENT_ID=your-client-id
GITHUB_CLIENT_SECRET=your-client-secret
```

## Session Configuration

Sessions use JWT tokens stored in cookies:

```typescript
// lib/auth.ts
export const authOptions: NextAuthOptions = {
  providers: [...],
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }
      return token;
    },
    async session({ session, token }) {
      session.user.id = token.id;
      session.user.role = token.role;
      return session;
    },
  },
};
```

## Password Security

Passwords are hashed using bcrypt:

```typescript
import bcrypt from 'bcryptjs';

// Hash password
const hashedPassword = await bcrypt.hash(password, 12);

// Verify password
const isValid = await bcrypt.compare(password, hashedPassword);
```
