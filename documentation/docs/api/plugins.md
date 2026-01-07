---
id: plugins
title: Plugins & Integrations
sidebar_label: Plugins
---

# Plugins & Integrations API

Extend Primus AI Platform with third-party integrations and custom plugins. Connect to external services, automate workflows, and enhance AI capabilities.

## Overview

The platform supports two types of extensions:

- **Plugins**: First and third-party extensions that add features
- **Integrations**: Direct connections to external services

## Plugins

Plugins extend platform functionality with new capabilities.

### List Available Plugins

Browse the plugin catalog.

```http
GET /api/plugins
```

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `category` | string | Filter by category |
| `isOfficial` | boolean | Filter official plugins only |
| `status` | string | Filter by status |

**Response:**

```json
{
  "success": true,
  "plugins": [
    {
      "id": "slack-notifier",
      "name": "Slack Notifier",
      "description": "Send AI results and notifications to Slack channels",
      "version": "1.2.0",
      "author": "Primus Team",
      "category": "Communication",
      "icon": "/icons/plugins/slack.svg",
      "permissions": ["notifications", "webhooks"],
      "status": "active",
      "installCount": 5420,
      "rating": 4.7,
      "isOfficial": true
    },
    {
      "id": "google-drive",
      "name": "Google Drive",
      "description": "Save and load files from Google Drive",
      "version": "2.0.1",
      "author": "Primus Team",
      "category": "Storage",
      "permissions": ["files:read", "files:write", "oauth"],
      "installCount": 8930,
      "rating": 4.8,
      "isOfficial": true
    },
    {
      "id": "notion-sync",
      "name": "Notion Sync",
      "description": "Sync AI-generated content with Notion pages",
      "version": "1.5.0",
      "category": "Productivity",
      "installCount": 6210,
      "rating": 4.6,
      "isOfficial": true
    },
    {
      "id": "github-integration",
      "name": "GitHub Integration",
      "description": "Commit code, create PRs, and manage repos with AI",
      "version": "1.8.2",
      "category": "Development",
      "installCount": 12450,
      "rating": 4.9,
      "isOfficial": true
    },
    {
      "id": "zapier-connector",
      "name": "Zapier Connector",
      "description": "Connect to 5000+ apps via Zapier webhooks",
      "version": "2.1.0",
      "category": "Automation",
      "installCount": 7890,
      "rating": 4.5,
      "isOfficial": true
    },
    {
      "id": "analytics-dashboard",
      "name": "Analytics Dashboard",
      "description": "Advanced usage analytics and insights",
      "version": "1.3.0",
      "category": "Analytics",
      "installCount": 4560,
      "rating": 4.4,
      "isOfficial": true
    }
  ],
  "categories": ["Communication", "Storage", "Productivity", "Development", "Automation", "Analytics"]
}
```

### Get Plugin Details

Get detailed information about a specific plugin.

```http
GET /api/plugins/{pluginId}
```

**Response:**

```json
{
  "success": true,
  "plugin": {
    "id": "slack-notifier",
    "name": "Slack Notifier",
    "description": "Send AI results and notifications to Slack channels",
    "version": "1.2.0",
    "author": "Primus Team",
    "category": "Communication",
    "icon": "/icons/plugins/slack.svg",
    "permissions": ["notifications", "webhooks"],
    "configSchema": {
      "webhookUrl": {
        "type": "string",
        "required": true,
        "description": "Slack incoming webhook URL"
      },
      "channel": {
        "type": "string",
        "required": false,
        "description": "Override default channel"
      },
      "notifyOn": {
        "type": "array",
        "items": "string",
        "default": ["completion", "error"],
        "description": "Events to notify on"
      }
    },
    "documentation": "https://docs.primussolutions.ai/plugins/slack-notifier",
    "changelog": "https://github.com/primus/plugins/releases"
  }
}
```



### Install Plugin

Install a plugin for the authenticated user.

```http
POST /api/plugins/{pluginId}/install
Content-Type: application/json
```

**Request Body:**

```json
{
  "config": {
    "webhookUrl": "https://hooks.slack.com/services/xxx/yyy/zzz",
    "channel": "#ai-notifications",
    "notifyOn": ["completion", "error"]
  },
  "teamId": "team-123"
}
```

**Response:**

```json
{
  "success": true,
  "installation": {
    "id": "inst_1234567890",
    "pluginId": "slack-notifier",
    "userId": "user-123",
    "teamId": "team-123",
    "config": {
      "webhookUrl": "https://hooks.slack.com/...",
      "channel": "#ai-notifications",
      "notifyOn": ["completion", "error"]
    },
    "status": "enabled",
    "installedAt": "2025-01-15T00:00:00Z"
  }
}
```

### List Installed Plugins

Get all plugins installed by the user.

```http
GET /api/plugins/installed
```

**Response:**

```json
{
  "success": true,
  "installations": [
    {
      "id": "inst_1234567890",
      "pluginId": "slack-notifier",
      "status": "enabled",
      "lastUsed": "2025-01-15T10:30:00Z",
      "installedAt": "2025-01-01T00:00:00Z",
      "plugin": {
        "id": "slack-notifier",
        "name": "Slack Notifier",
        "version": "1.2.0"
      }
    }
  ]
}
```

### Update Plugin Config

Update configuration for an installed plugin.

```http
PATCH /api/plugins/installed/{installationId}
Content-Type: application/json
```

**Request Body:**

```json
{
  "config": {
    "channel": "#new-channel",
    "notifyOn": ["completion"]
  }
}
```

### Uninstall Plugin

Remove an installed plugin.

```http
DELETE /api/plugins/installed/{installationId}
```

**Response:**

```json
{
  "success": true,
  "message": "Plugin uninstalled"
}
```

## Integrations

Connect to external services for enhanced functionality.

### List Available Integrations

Browse available integrations.

```http
GET /api/integrations
```

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `category` | string | Filter by category |

**Response:**

```json
{
  "success": true,
  "integrations": [
    {
      "id": "openai",
      "name": "OpenAI",
      "provider": "OpenAI",
      "type": "api_key",
      "description": "Connect your OpenAI account for GPT-4 and DALL-E access",
      "icon": "/icons/integrations/openai.svg",
      "category": "AI Provider",
      "isPopular": true,
      "configFields": [
        {"name": "apiKey", "type": "password", "label": "API Key", "required": true},
        {"name": "organization", "type": "text", "label": "Organization ID", "required": false}
      ]
    },
    {
      "id": "anthropic",
      "name": "Anthropic",
      "provider": "Anthropic",
      "type": "api_key",
      "description": "Connect your Anthropic account for Claude access",
      "category": "AI Provider",
      "isPopular": true,
      "configFields": [
        {"name": "apiKey", "type": "password", "label": "API Key", "required": true}
      ]
    },
    {
      "id": "slack",
      "name": "Slack",
      "provider": "Slack",
      "type": "oauth",
      "description": "Send notifications and interact via Slack",
      "category": "Communication",
      "isPopular": true,
      "scopes": ["chat:write", "channels:read", "users:read"]
    },
    {
      "id": "github",
      "name": "GitHub",
      "provider": "GitHub",
      "type": "oauth",
      "description": "Access repositories and create commits",
      "category": "Development",
      "isPopular": true,
      "scopes": ["repo", "read:user"]
    },
    {
      "id": "stripe",
      "name": "Stripe",
      "provider": "Stripe",
      "type": "api_key",
      "description": "Manage payments and subscriptions",
      "category": "Payments",
      "isPopular": true,
      "configFields": [
        {"name": "secretKey", "type": "password", "label": "Secret Key", "required": true},
        {"name": "publishableKey", "type": "text", "label": "Publishable Key", "required": true}
      ]
    }
  ],
  "categories": ["AI Provider", "Communication", "Development", "Storage", "Payments"]
}
```

### Connect Integration

Set up a new integration.

```http
POST /api/integrations/{integrationId}/connect
Content-Type: application/json
```

**Request Body (API Key type):**

```json
{
  "config": {
    "apiKey": "sk-xxxxxxxxxxxxxxxxxxxx",
    "organization": "org-xxxxxxxx"
  }
}
```

**Request Body (OAuth type):**

OAuth integrations redirect to the provider's authorization page.

```json
{
  "redirectUrl": "https://app.example.com/integrations/callback"
}
```

**Response (API Key):**

```json
{
  "success": true,
  "message": "Integration connected successfully"
}
```

**Response (OAuth):**

```json
{
  "success": true,
  "authUrl": "https://github.com/login/oauth/authorize?client_id=xxx&scope=repo"
}
```

### List Connected Integrations

Get all integrations connected by the user.

```http
GET /api/integrations/connected
```

**Response:**

```json
{
  "success": true,
  "integrations": [
    {
      "integrationId": "openai",
      "status": "connected",
      "hasConfig": true,
      "integration": {
        "id": "openai",
        "name": "OpenAI",
        "provider": "OpenAI"
      }
    },
    {
      "integrationId": "github",
      "status": "connected",
      "hasConfig": true,
      "integration": {
        "id": "github",
        "name": "GitHub",
        "provider": "GitHub"
      }
    }
  ]
}
```

### Disconnect Integration

Remove an integration connection.

```http
DELETE /api/integrations/{integrationId}/disconnect
```

**Response:**

```json
{
  "success": true,
  "message": "Integration disconnected"
}
```

## Plugin Categories

| Category | Description |
|----------|-------------|
| Communication | Slack, Discord, Teams notifications |
| Storage | Google Drive, Dropbox, S3 |
| Productivity | Notion, Trello, Asana |
| Development | GitHub, GitLab, Jira |
| Automation | Zapier, Make, n8n |
| Analytics | Custom dashboards, reporting |

## Integration Types

| Type | Description | Auth Flow |
|------|-------------|-----------|
| `api_key` | Direct API key configuration | Paste key in settings |
| `oauth` | OAuth 2.0 authorization | Redirect to provider |
| `webhook` | Webhook URL configuration | Paste URL in settings |

## Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| `PLUGIN_NOT_FOUND` | 404 | Plugin doesn't exist |
| `ALREADY_INSTALLED` | 409 | Plugin already installed |
| `INVALID_CONFIG` | 400 | Configuration validation failed |
| `INTEGRATION_ERROR` | 503 | External service error |
| `OAUTH_FAILED` | 401 | OAuth authorization failed |

## Next Steps

- [Workflows](/docs/api/workflows) - Use integrations in workflows
- [Webhooks](/docs/api/webhooks) - Receive events from integrations
- [Custom Plugins](/docs/guides/custom-plugins) - Build your own plugins
