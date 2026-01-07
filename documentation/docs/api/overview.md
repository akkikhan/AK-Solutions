---
id: overview
title: API Overview
sidebar_label: Overview
---

# API Reference

The Primus AI Platform provides a comprehensive REST API for integrating AI capabilities into your applications.

## Base URL

```
Production: https://api.primussolutions.ai/v1
Development: http://localhost:3000/api
```

## Authentication

All API requests require authentication via API key or session token.

### API Key Authentication

```bash
curl -X POST https://api.primussolutions.ai/v1/generate/text \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"prompt": "Hello"}'
```

### Session Authentication

For browser-based applications, use session cookies from NextAuth.

## Response Format

All responses follow this structure:

```json
{
  "success": true,
  "data": { ... },
  "error": null,
  "meta": {
    "provider": "ollama",
    "model": "llama2",
    "latency": 1234
  }
}
```

### Error Response

```json
{
  "success": false,
  "data": null,
  "error": {
    "code": "INSUFFICIENT_CREDITS",
    "message": "You don't have enough credits for this operation"
  }
}
```


## API Endpoints

### Generation Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/generate/text` | Generate text |
| POST | `/api/generate/chat` | Chat completion |
| POST | `/api/generate/image` | Generate images |
| POST | `/api/generate/voice` | Text-to-speech |
| POST | `/api/generate/video` | Generate videos |

### Model Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/models` | List available models |
| GET | `/api/models/status` | Provider status |
| GET | `/api/models/:id` | Model details |

### Conversation Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/conversations` | List conversations |
| POST | `/api/conversations` | Create conversation |
| GET | `/api/conversations/:id` | Get conversation |
| DELETE | `/api/conversations/:id` | Delete conversation |

### File Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/files/upload` | Upload file |
| GET | `/api/files/list` | List files |
| GET | `/api/files/:id` | Get file |
| DELETE | `/api/files/:id` | Delete file |

### Authentication Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/logout` | Logout |
| GET | `/api/auth/me` | Current user |

## Rate Limits

| Plan | Requests/min | Requests/day |
|------|--------------|--------------|
| Free | 10 | 100 |
| Pro | 60 | 1,000 |
| Enterprise | 300 | 10,000 |

## Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| `UNAUTHORIZED` | 401 | Invalid/missing authentication |
| `FORBIDDEN` | 403 | Insufficient permissions |
| `INSUFFICIENT_CREDITS` | 402 | Not enough credits |
| `RATE_LIMITED` | 429 | Too many requests |
| `INVALID_REQUEST` | 400 | Malformed request |
| `NOT_FOUND` | 404 | Resource not found |
| `PROVIDER_ERROR` | 503 | AI provider unavailable |

## SDKs

Coming soon:
- JavaScript/TypeScript SDK
- Python SDK
- Go SDK
