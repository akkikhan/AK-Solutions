---
id: api-keys
title: API Keys Management
sidebar_label: API Keys
---

# API Keys Management

Create and manage API keys for programmatic access to the Primus AI Platform. API keys provide secure, scoped access for applications and integrations.

## Overview

API keys enable server-to-server integration without user sessions. Each key has configurable scopes, expiration, and usage tracking.

**Key Format:** `pk_live_xxxxxxxxxxxxxxxxxxxxxxxxxxxx` (production) or `pk_test_xxxx...` (development)

## Security Model

- Keys are hashed before storage (SHA-256)
- Raw key shown only once at creation
- Scoped access limits potential damage
- Automatic expiration support
- Usage tracking and audit logs

## Available Scopes

| Scope | Description |
|-------|-------------|
| `read` | Read access to resources |
| `write` | Write access to resources |
| `generate:text` | Text generation API |
| `generate:image` | Image generation API |
| `generate:voice` | Voice generation API |
| `generate:all` | All generation capabilities |
| `files:read` | Read uploaded files |
| `files:write` | Upload and manage files |
| `teams:read` | Read team information |
| `teams:manage` | Manage team members |
| `admin` | Full administrative access |

## Endpoints

### List API Keys

Retrieve all API keys for the authenticated user.

```http
GET /api/keys
```

**Response:**

```json
{
  "success": true,
  "keys": [
    {
      "id": "key_abc123",
      "name": "Production API Key",
      "keyPrefix": "pk_live_xxxx",
      "scopes": ["generate:all", "files:read"],
      "expiresAt": "2024-12-31T23:59:59Z",
      "lastUsedAt": "2024-01-20T15:30:00Z",
      "usageCount": 1542,
      "createdAt": "2024-01-01T00:00:00Z",
      "status": "active"
    }
  ],
  "availableScopes": {
    "read": "Read access to resources",
    "write": "Write access to resources",
    "generate:text": "Text generation",
    "generate:image": "Image generation",
    "generate:voice": "Voice generation",
    "generate:all": "All generation capabilities",
    "files:read": "Read files",
    "files:write": "Upload and manage files",
    "teams:read": "Read team information",
    "teams:manage": "Manage team members",
    "admin": "Full administrative access"
  }
}
```

### Create API Key

Generate a new API key with specified scopes.

```http
POST /api/keys
Content-Type: application/json

{
  "name": "Production Integration",
  "scopes": ["generate:all", "files:read"],
  "expiresIn": 365,
  "teamId": "team_abc123"
}
```

**Parameters:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | string | Yes | Descriptive name for the key |
| `scopes` | array | No | Permission scopes (default: `["generate:all", "files:read"]`) |
| `expiresIn` | number | No | Days until expiration (null = never) |
| `teamId` | string | No | Associate with team |

**Response:**

```json
{
  "success": true,
  "apiKey": {
    "id": "key_new123",
    "name": "Production Integration",
    "keyPrefix": "pk_live_8f3d",
    "scopes": ["generate:all", "files:read"],
    "expiresAt": "2025-01-20T15:30:00Z",
    "createdAt": "2024-01-20T15:30:00Z"
  },
  "rawKey": "pk_live_8f3d4e5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e",
  "warning": "Save this key now. You will not be able to see it again."
}
```

:::danger Critical
The `rawKey` is only returned once. Store it securely immediately. It cannot be retrieved again.
:::

### Delete API Key

Permanently delete an API key.

```http
DELETE /api/keys?id=key_abc123
```

**Response:**

```json
{
  "success": true,
  "message": "API key deleted"
}
```

## Using API Keys

### Authentication Methods

**1. Authorization Header (Recommended)**

```bash
curl -X POST https://api.primus.ai/api/generate/text \
  -H "Authorization: Bearer pk_live_xxxxxxxxxxxx" \
  -H "Content-Type: application/json" \
  -d '{"prompt": "Hello"}'
```

**2. X-API-Key Header**

```bash
curl -X POST https://api.primus.ai/api/generate/text \
  -H "X-API-Key: pk_live_xxxxxxxxxxxx" \
  -H "Content-Type: application/json" \
  -d '{"prompt": "Hello"}'
```

**3. Query Parameter (Not Recommended)**

```bash
curl "https://api.primus.ai/api/generate/text?api_key=pk_live_xxx"
```

:::warning Security Note
Avoid using query parameters as they may be logged in server access logs.
:::

## Scope Checking

The API validates scopes for each request:

```typescript
// Server-side scope validation
import { apiKeyService } from '@/lib/services/api-key-service';

const validation = await apiKeyService.validateKey(rawKey);

if (!validation.valid) {
  return { error: validation.error };
}

// Check specific scope
if (!apiKeyService.hasScope(validation.apiKey, 'generate:image')) {
  return { error: 'Scope generate:image required' };
}
```

### Scope Hierarchy

- `admin` scope grants all permissions
- `generate:all` grants all `generate:*` permissions
- Specific scopes like `generate:text` grant only that permission

## Rate Limiting

API keys can have custom rate limits:

| Plan | Default Rate Limit |
|------|-------------------|
| Free | 10 requests/minute |
| Starter | 60 requests/minute |
| Professional | 120 requests/minute |
| Enterprise | Custom |

**Rate Limit Headers:**

```http
X-RateLimit-Limit: 60
X-RateLimit-Remaining: 45
X-RateLimit-Reset: 1705765800
```

## Code Examples

### JavaScript/TypeScript

```typescript
// Create a new API key
async function createApiKey(name: string, scopes: string[]) {
  const response = await fetch('/api/keys', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({
      name,
      scopes,
      expiresIn: 90 // 90 days
    })
  });

  const data = await response.json();
  
  if (data.success) {
    // IMPORTANT: Save this key securely!
    console.log('Raw Key (save now!):', data.rawKey);
    return data.apiKey;
  }
  
  throw new Error(data.error);
}

// Use API key for requests
async function generateText(prompt: string, apiKey: string) {
  const response = await fetch('/api/generate/text', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ prompt })
  });

  return response.json();
}
```

### Python

```python
import requests

API_KEY = 'pk_live_xxxxxxxxxxxx'
BASE_URL = 'https://api.primus.ai'

# Generate text
def generate_text(prompt):
    response = requests.post(
        f'{BASE_URL}/api/generate/text',
        headers={
            'Authorization': f'Bearer {API_KEY}',
            'Content-Type': 'application/json'
        },
        json={'prompt': prompt}
    )
    return response.json()

# Generate image
def generate_image(prompt, style='realistic'):
    response = requests.post(
        f'{BASE_URL}/api/generate/image',
        headers={
            'Authorization': f'Bearer {API_KEY}',
            'Content-Type': 'application/json'
        },
        json={
            'prompt': prompt,
            'style': style
        }
    )
    return response.json()

# Example usage
result = generate_text('Explain quantum computing in simple terms')
print(result['data']['text'])
```

### Node.js with Environment Variables

```javascript
// .env
// PRIMUS_API_KEY=pk_live_xxxxxxxxxxxx

const apiKey = process.env.PRIMUS_API_KEY;

async function callPrimusAPI(endpoint, body) {
  const response = await fetch(`https://api.primus.ai${endpoint}`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'API call failed');
  }

  return response.json();
}

// Usage
const result = await callPrimusAPI('/api/generate/text', {
  prompt: 'Write a haiku about coding'
});
```

## Key Management Best Practices

### 1. Use Minimal Scopes

Only request scopes your application needs:

```javascript
// ❌ Bad: Too permissive
{ scopes: ['admin'] }

// ✅ Good: Minimal required scopes
{ scopes: ['generate:text', 'files:read'] }
```

### 2. Set Expiration

Always set an expiration for keys:

```javascript
{
  name: 'Production Key',
  expiresIn: 90 // Rotate every 90 days
}
```

### 3. Rotate Keys Regularly

Create new keys before old ones expire:

```javascript
// Rotate key workflow
const newKey = await createApiKey('Production - Rotation 2024-Q2', scopes);
// Update your application with newKey.rawKey
// Delete old key after verification
await deleteApiKey(oldKeyId);
```

### 4. Environment Variables

Never hardcode keys:

```bash
# .env (not committed to git)
PRIMUS_API_KEY=pk_live_xxxxxxxxxxxx
```

### 5. Monitor Usage

Check key usage regularly:

```javascript
const keys = await listApiKeys();
keys.forEach(key => {
  console.log(`${key.name}: ${key.usageCount} uses, last used ${key.lastUsedAt}`);
});
```

## Error Responses

| Status | Code | Description |
|--------|------|-------------|
| 400 | `INVALID_REQUEST` | Missing key name or invalid scopes |
| 401 | `INVALID_API_KEY` | Key not found or invalid format |
| 401 | `EXPIRED_API_KEY` | Key has expired |
| 401 | `REVOKED_API_KEY` | Key has been revoked |
| 403 | `INSUFFICIENT_SCOPE` | Key lacks required scope |
| 404 | `KEY_NOT_FOUND` | Key ID not found |
| 429 | `RATE_LIMITED` | Too many requests |

## Audit Trail

All API key operations are logged:

```json
{
  "action": "api_key.created",
  "userId": "user_xyz",
  "userEmail": "user@example.com",
  "resource": "api_key",
  "resourceId": "key_abc123",
  "details": {
    "name": "Production Key",
    "scopes": ["generate:all"]
  },
  "timestamp": "2024-01-20T15:30:00Z"
}
```

View audit logs in the dashboard or via API at `/api/teams/:teamId/audit`.
