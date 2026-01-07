# API Reference - Primus AI Platform

Complete API documentation for Primus AI Platform.

---

## Table of Contents

1. [Overview](#overview)
2. [Authentication](#authentication)
3. [Base URL](#base-url)
4. [Response Format](#response-format)
5. [Error Handling](#error-handling)
6. [Rate Limiting](#rate-limiting)
7. [API Endpoints](#api-endpoints)
   - [Authentication](#authentication-endpoints)
   - [AI Generation](#ai-generation-endpoints)
   - [Models](#model-endpoints)
   - [Conversations](#conversation-endpoints)
   - [Files](#file-endpoints)
   - [API Keys](#api-key-endpoints)
   - [Users](#user-endpoints)

---

## Overview

The Primus AI Platform API provides programmatic access to all AI generation capabilities and platform features.

### Key Features
- RESTful API design
- JSON request/response format
- API key or session authentication
- Comprehensive error handling
- Rate limiting protection

---

## Authentication

### API Key Authentication

Include your API key in requests using one of these methods:

**Authorization Header (Recommended)**
```bash
curl -H "Authorization: Bearer pk_live_xxxxx" \
     https://api.primussolutions.ai/api/generate/text
```

**X-API-Key Header**
```bash
curl -H "X-API-Key: pk_live_xxxxx" \
     https://api.primussolutions.ai/api/generate/text
```

### Session Authentication

For browser-based applications, use NextAuth.js session cookies.

### Getting an API Key

1. Log in to your Primus account
2. Navigate to **Settings** > **API Keys**
3. Click **Create New Key**
4. Copy and securely store your key

---

## Base URL

```
Production: https://api.primussolutions.ai
Development: http://localhost:3000
```

---

## Response Format

### Success Response

```json
{
  "success": true,
  "data": {
    "content": "Generated content here",
    "provider": "ollama",
    "model": "llama3.2",
    "latency": 1234
  }
}
```

### Error Response

```json
{
  "success": false,
  "error": "Error message description",
  "code": "ERROR_CODE"
}
```

---

## Error Handling

### HTTP Status Codes

| Code | Description |
|------|-------------|
| 200 | Success |
| 400 | Bad Request - Invalid parameters |
| 401 | Unauthorized - Invalid or missing API key |
| 403 | Forbidden - Insufficient permissions |
| 404 | Not Found - Resource doesn't exist |
| 429 | Too Many Requests - Rate limit exceeded |
| 500 | Internal Server Error |
| 503 | Service Unavailable - AI provider down |

### Error Codes

| Code | Description |
|------|-------------|
| `INVALID_API_KEY` | API key is invalid or expired |
| `INSUFFICIENT_CREDITS` | Not enough credits for operation |
| `RATE_LIMIT_EXCEEDED` | Too many requests |
| `INVALID_REQUEST` | Request validation failed |
| `PROVIDER_UNAVAILABLE` | AI provider not available |

---

## Rate Limiting

| Tier | Requests/Minute | Requests/Day |
|------|-----------------|--------------|
| Free | 10 | 100 |
| Starter | 30 | 1,000 |
| Professional | 60 | 5,000 |
| Enterprise | 120 | Unlimited |

Rate limit headers included in responses:
```
X-RateLimit-Limit: 60
X-RateLimit-Remaining: 45
X-RateLimit-Reset: 1640000000
```


---

## API Endpoints

### Authentication Endpoints

#### POST /api/auth/login

Login with email and password.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "your-password"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "user_123",
      "email": "user@example.com",
      "name": "John Doe",
      "credits": 100,
      "plan": "starter"
    },
    "token": "jwt-token-here"
  }
}
```

#### POST /api/auth/register

Create a new account.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "your-password",
  "name": "John Doe"
}
```

#### POST /api/auth/logout

End current session.

#### GET /api/auth/me

Get current user information.

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "user_123",
    "email": "user@example.com",
    "name": "John Doe",
    "credits": 100,
    "plan": "starter",
    "createdAt": "2024-01-15T10:30:00Z"
  }
}
```

---

### AI Generation Endpoints

#### POST /api/generate/text

Generate text content.

**Request:**
```json
{
  "prompt": "Write a poem about technology",
  "model": "llama3.2",
  "temperature": 0.7,
  "maxTokens": 1000,
  "systemPrompt": "You are a creative writer."
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "content": "Generated text content here...",
    "provider": "ollama",
    "model": "llama3.2",
    "latency": 1234,
    "tokens": {
      "prompt": 15,
      "completion": 150,
      "total": 165
    }
  }
}
```

#### POST /api/generate/chat

Send chat messages.

**Request:**
```json
{
  "messages": [
    {"role": "system", "content": "You are a helpful assistant."},
    {"role": "user", "content": "Hello!"}
  ],
  "model": "llama3.2",
  "temperature": 0.7,
  "maxTokens": 2048
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "content": "Hello! How can I help you today?",
    "provider": "ollama",
    "model": "llama3.2",
    "latency": 890
  }
}
```

#### POST /api/generate/image

Generate images from text.

**Request:**
```json
{
  "prompt": "A sunset over mountains, digital art",
  "width": 1024,
  "height": 1024,
  "style": "photorealistic",
  "n": 1
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "images": [
      {
        "url": "https://storage.../image.png",
        "base64": "base64-encoded-image..."
      }
    ],
    "provider": "stability",
    "model": "stable-diffusion-xl",
    "latency": 5234
  }
}
```

#### POST /api/generate/voice

Convert text to speech.

**Request:**
```json
{
  "text": "Hello, welcome to Primus AI Platform.",
  "voice": "alloy",
  "speed": 1.0,
  "format": "mp3"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "audioUrl": "https://storage.../audio.mp3",
    "audioBase64": "base64-encoded-audio...",
    "duration": 3.5,
    "provider": "elevenlabs"
  }
}
```

#### POST /api/generate/video

Generate videos from text or images.

**Request:**
```json
{
  "prompt": "A rocket launching into space",
  "duration": 5,
  "resolution": "1080p"
}
```

---

### Model Endpoints

#### GET /api/models

List available AI models.

**Response:**
```json
{
  "success": true,
  "data": {
    "models": [
      {
        "id": "llama3.2",
        "name": "Llama 3.2",
        "provider": "ollama",
        "capabilities": ["text", "chat"],
        "contextLength": 8192
      },
      {
        "id": "gpt-4-turbo",
        "name": "GPT-4 Turbo",
        "provider": "openai",
        "capabilities": ["text", "chat", "vision"],
        "contextLength": 128000
      }
    ]
  }
}
```


#### GET /api/models/:modelId

Get details for a specific model.

#### GET /api/models/status

Check model availability status.

**Response:**
```json
{
  "success": true,
  "data": {
    "providers": [
      {
        "name": "ollama",
        "available": true,
        "models": ["llama3.2", "mistral"],
        "defaultModel": "llama3.2",
        "capabilities": ["text", "embedding"]
      },
      {
        "name": "openai",
        "available": true,
        "models": ["gpt-4-turbo", "gpt-3.5-turbo", "dall-e-3"],
        "defaultModel": "gpt-4-turbo",
        "capabilities": ["text", "image", "voice"]
      }
    ]
  }
}
```

---

### Conversation Endpoints

#### GET /api/conversations

List user's conversations.

**Query Parameters:**
- `toolId` (optional): Filter by tool
- `limit` (default: 20): Number of results
- `offset` (default: 0): Pagination offset

**Response:**
```json
{
  "success": true,
  "data": {
    "conversations": [
      {
        "id": "conv_123",
        "title": "AI Poetry Discussion",
        "toolId": "text-generator",
        "summary": "Conversation about writing poetry...",
        "createdAt": "2024-01-15T10:30:00Z",
        "updatedAt": "2024-01-15T11:45:00Z"
      }
    ],
    "total": 45,
    "hasMore": true
  }
}
```

#### GET /api/conversations/:id

Get conversation with messages.

#### POST /api/conversations

Create a new conversation.

**Request:**
```json
{
  "title": "My Conversation",
  "toolId": "text-generator"
}
```

#### DELETE /api/conversations/:id

Delete a conversation.

---

### File Endpoints

#### POST /api/files/upload

Upload a file.

**Request:** Multipart form data with file

**Response:**
```json
{
  "success": true,
  "data": {
    "fileId": "file_123",
    "filename": "document.pdf",
    "mimeType": "application/pdf",
    "size": 1024567,
    "url": "/uploads/file_123.pdf"
  }
}
```

#### GET /api/files/list

List uploaded files.

#### GET /api/files/:fileId

Get file information.

#### DELETE /api/files/:fileId

Delete a file.

---

### API Key Endpoints

#### GET /api/keys

List user's API keys.

**Response:**
```json
{
  "success": true,
  "data": {
    "keys": [
      {
        "id": "key_123",
        "name": "Production Key",
        "keyPrefix": "pk_live_xxxx",
        "scopes": ["generate:all", "files:read"],
        "createdAt": "2024-01-15T10:30:00Z",
        "lastUsedAt": "2024-01-20T14:22:00Z",
        "usageCount": 1234,
        "status": "active"
      }
    ]
  }
}
```

#### POST /api/keys

Create a new API key.

**Request:**
```json
{
  "name": "My API Key",
  "scopes": ["generate:text", "generate:image"],
  "expiresIn": 365
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "apiKey": {
      "id": "key_123",
      "name": "My API Key",
      "keyPrefix": "pk_live_xxxx"
    },
    "rawKey": "pk_live_xxxxxxxxxxxxxxxxxxxxxxxx"
  }
}
```

> ⚠️ **Important**: The `rawKey` is only returned once at creation. Store it securely!

#### DELETE /api/keys/:keyId

Revoke an API key.

---

### User Endpoints

#### GET /api/auth/credits

Get credit balance.

**Response:**
```json
{
  "success": true,
  "data": {
    "credits": 4500,
    "plan": "professional",
    "usageThisMonth": 500
  }
}
```

#### GET /api/payments/plans

Get available subscription plans.

#### POST /api/payments/checkout

Create checkout session for credits or subscription.

---

### Health & Status

#### GET /api/health

Check API health status.

**Response:**
```json
{
  "status": "operational",
  "timestamp": "2024-01-20T14:30:00Z",
  "services": {
    "database": true,
    "ai_providers": true,
    "storage": true
  }
}
```

---

## Code Examples

### Python

```python
import requests

API_KEY = "pk_live_xxxxx"
BASE_URL = "https://api.primussolutions.ai"

def generate_text(prompt):
    response = requests.post(
        f"{BASE_URL}/api/generate/text",
        headers={"Authorization": f"Bearer {API_KEY}"},
        json={"prompt": prompt}
    )
    return response.json()

result = generate_text("Write a haiku about coding")
print(result["data"]["content"])
```

### JavaScript/Node.js

```javascript
const API_KEY = 'pk_live_xxxxx';
const BASE_URL = 'https://api.primussolutions.ai';

async function generateText(prompt) {
  const response = await fetch(`${BASE_URL}/api/generate/text`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ prompt }),
  });
  return response.json();
}

const result = await generateText('Write a haiku about coding');
console.log(result.data.content);
```

### cURL

```bash
curl -X POST https://api.primussolutions.ai/api/generate/text \
  -H "Authorization: Bearer pk_live_xxxxx" \
  -H "Content-Type: application/json" \
  -d '{"prompt": "Write a haiku about coding"}'
```

---

**Next**: [Architecture →](./architecture.md)
