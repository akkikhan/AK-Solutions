---
id: webhooks
title: Webhooks
sidebar_label: Webhooks
---

# Webhooks API

Receive real-time notifications when events occur in the Primus AI Platform.

## Overview

Webhooks allow your application to:
- Receive notifications when generations complete
- Track credit usage in real-time
- Monitor team activities
- Trigger external workflows

## Configuration

### Register a Webhook

```http
POST /api/webhooks
Content-Type: application/json
Authorization: Bearer YOUR_API_KEY
```

**Request Body:**

```json
{
  "url": "https://your-server.com/webhooks/primus",
  "events": [
    "generation.completed",
    "generation.failed",
    "credits.low",
    "credits.depleted"
  ],
  "secret": "whsec_your_secret_key"
}
```

**Response:**

```json
{
  "success": true,
  "webhook": {
    "id": "wh_1234567890",
    "url": "https://your-server.com/webhooks/primus",
    "events": ["generation.completed", "generation.failed", "credits.low", "credits.depleted"],
    "status": "active",
    "createdAt": "2025-01-15T00:00:00Z"
  }
}
```

## Webhook Events

### Generation Events

| Event | Description |
|-------|-------------|
| `generation.started` | AI generation has started |
| `generation.completed` | AI generation completed successfully |
| `generation.failed` | AI generation encountered an error |

**Payload Example:**

```json
{
  "id": "evt_1234567890",
  "type": "generation.completed",
  "timestamp": "2025-01-15T10:30:00Z",
  "data": {
    "generationId": "gen_abc123",
    "tool": "text-generator",
    "model": "gpt-4-turbo",
    "creditsUsed": 5,
    "duration": 2500,
    "userId": "user_123"
  }
}
```

### Credit Events

| Event | Description |
|-------|-------------|
| `credits.low` | Credits below threshold (default: 100) |
| `credits.depleted` | Credits reached zero |
| `credits.added` | Credits purchased or allocated |

### Team Events

| Event | Description |
|-------|-------------|
| `team.member.joined` | New member accepted invitation |
| `team.member.removed` | Member was removed |
| `team.settings.updated` | Team settings changed |

### Workflow Events

| Event | Description |
|-------|-------------|
| `workflow.run.started` | Workflow execution started |
| `workflow.run.completed` | Workflow finished successfully |
| `workflow.run.failed` | Workflow encountered an error |

## Webhook Security

### Signature Verification

All webhook requests include a signature header for verification:

```
X-Primus-Signature: sha256=abc123...
X-Primus-Timestamp: 1642459200
```

**Verification (Node.js):**

```javascript
const crypto = require('crypto');

function verifyWebhook(payload, signature, timestamp, secret) {
  const signedPayload = `${timestamp}.${payload}`;
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(signedPayload)
    .digest('hex');
  
  return `sha256=${expectedSignature}` === signature;
}
```

**Verification (Python):**

```python
import hmac
import hashlib

def verify_webhook(payload, signature, timestamp, secret):
    signed_payload = f"{timestamp}.{payload}"
    expected = hmac.new(
        secret.encode(),
        signed_payload.encode(),
        hashlib.sha256
    ).hexdigest()
    return f"sha256={expected}" == signature
```

### Timestamp Validation

Reject requests older than 5 minutes to prevent replay attacks:

```javascript
const MAX_AGE = 5 * 60 * 1000; // 5 minutes

function isValidTimestamp(timestamp) {
  const age = Date.now() - (timestamp * 1000);
  return age < MAX_AGE;
}
```

## Retry Policy

Failed webhook deliveries are retried:

| Attempt | Delay |
|---------|-------|
| 1 | Immediate |
| 2 | 1 minute |
| 3 | 5 minutes |
| 4 | 30 minutes |
| 5 | 2 hours |

After 5 failed attempts, the webhook is marked as failed and disabled.

## Managing Webhooks

### List Webhooks

```http
GET /api/webhooks
```

### Update Webhook

```http
PATCH /api/webhooks/{webhookId}
Content-Type: application/json
```

### Delete Webhook

```http
DELETE /api/webhooks/{webhookId}
```

### Test Webhook

Send a test event to verify configuration:

```http
POST /api/webhooks/{webhookId}/test
```

## Best Practices

1. **Always verify signatures** - Never trust unverified webhooks
2. **Respond quickly** - Return 200 within 5 seconds
3. **Process async** - Queue webhook processing for long tasks
4. **Handle duplicates** - Events may be delivered more than once
5. **Log everything** - Track webhook deliveries for debugging

## Next Steps

- [API Keys](/docs/api/api-keys) - Authenticate webhook requests
- [Workflows](/docs/api/workflows) - Trigger workflows from webhooks
- [Plugins](/docs/api/plugins) - Use webhooks with integrations
