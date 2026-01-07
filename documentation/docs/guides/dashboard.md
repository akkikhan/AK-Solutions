---
id: dashboard
title: Dashboard Guide
sidebar_label: Dashboard
---

# Dashboard Guide

The Primus AI Platform dashboard provides centralized access to all features, analytics, and settings. This guide covers every dashboard section.

## Dashboard Overview

After logging in, you'll see the main dashboard with:

```
┌─────────────────────────────────────────────────────────────────┐
│  Navigation Bar                              [Profile] [Settings]│
├────────────┬────────────────────────────────────────────────────┤
│            │                                                     │
│  Sidebar   │                  Main Content Area                  │
│            │                                                     │
│  • Dashboard│  ┌──────────────┐  ┌──────────────┐                │
│  • Tools   │  │ Credits      │  │ Recent       │                │
│  • Credits │  │ Balance      │  │ Activity     │                │
│  • API Keys│  └──────────────┘  └──────────────┘                │
│  • Apps    │                                                     │
│  • Teams   │  ┌─────────────────────────────────────────────┐   │
│  • Settings│  │              Quick Actions                   │   │
│            │  └─────────────────────────────────────────────┘   │
└────────────┴────────────────────────────────────────────────────┘
```

## Dashboard Home

**Path:** `/dashboard`

The main dashboard displays:

### Credits Overview
- Current balance
- Credits used this month
- Credits remaining
- Usage trend chart

### Recent Activity
- Last 10 generations
- Tool usage breakdown
- Quick access to results

### Quick Actions
- Start new generation
- Access frequently used tools
- View notifications

## Tools Section

**Path:** `/dashboard/tools`

Access all AI tools organized by category:

### Text & Content
- Text Generator
- Code Assistant
- Document Editor

### Image & Visual
- Image Generator
- Avatar Creator
- Photo Restoration

### Video & Audio
- Video Generator
- Voice Generator
- Podcast Generator
- Music Production

### Productivity
- Presentation Maker
- Resume Creator
- PDF Toolbox
- Whiteboard

### Development
- Website Builder
- APK Builder
- iOS Builder
- Component Builder
- MCP Builder

## API Keys Management

**Path:** `/dashboard/api-keys`

Manage programmatic access to the platform.

### Features
- **Create Keys**: Generate new API keys with custom scopes
- **View Keys**: See all active keys (prefix only)
- **Revoke Keys**: Disable keys without deleting
- **Delete Keys**: Permanently remove keys
- **Usage Stats**: View per-key usage metrics

### Key Details View
```
┌─────────────────────────────────────────────────────────────────┐
│ Production API Key                                    [Active]   │
├─────────────────────────────────────────────────────────────────┤
│ Key Prefix:  pk_live_xxxx...                                    │
│ Created:     January 1, 2025                                    │
│ Last Used:   2 hours ago                                        │
│ Usage:       1,523 requests                                     │
│ Scopes:      generate:all, files:read                           │
│ Rate Limit:  300 req/min                                        │
├─────────────────────────────────────────────────────────────────┤
│ [Edit]  [Revoke]  [Delete]                                      │
└─────────────────────────────────────────────────────────────────┘
```

## API Marketplace

**Path:** `/dashboard/api-marketplace`

Discover and subscribe to third-party APIs and services.

### Categories
- AI Models
- Data Services
- Storage Providers
- Analytics Tools
- Communication APIs

### Marketplace Features
- Browse available APIs
- View pricing and limits
- One-click integration
- Usage monitoring



## Apps Management

**Path:** `/dashboard/apps`

Manage custom applications built with the platform.

### App Types
- **Web Apps**: Generated websites and web applications
- **Mobile Apps**: APK and iOS builds
- **Components**: Reusable React/Vue components
- **MCP Servers**: Model Context Protocol servers

### App Dashboard
```
┌─────────────────────────────────────────────────────────────────┐
│ My Shopping App                                        [Active]  │
├─────────────────────────────────────────────────────────────────┤
│ Type:        Web Application                                    │
│ Created:     January 10, 2025                                   │
│ Last Build:  January 14, 2025                                   │
│ Status:      Deployed                                           │
│ URL:         https://myshop.primus.app                          │
├─────────────────────────────────────────────────────────────────┤
│ [Preview]  [Edit]  [Deploy]  [Download]  [Delete]               │
└─────────────────────────────────────────────────────────────────┘
```

### App Actions
- **Preview**: View app in sandbox
- **Edit**: Modify app configuration
- **Deploy**: Publish to production
- **Download**: Get source code
- **Delete**: Remove app

## Clients Management

**Path:** `/dashboard/clients`

Manage OAuth clients and third-party integrations.

### Client Registration
Create OAuth clients for:
- Custom integrations
- Third-party applications
- Webhook configurations

### Client Details
- Client ID
- Client Secret (hidden)
- Redirect URIs
- Allowed scopes
- Usage statistics

## Teams Dashboard

**Path:** `/dashboard/teams`

Manage team settings and members (for team owners/admins).

### Team Overview
- Team name and description
- Member count
- Credit pool balance
- Current plan

### Member Management
- Invite new members
- Update member roles
- Remove members
- View member activity

### Team Settings
- Credit sharing policies
- Member permissions
- Notification preferences
- SSO configuration (Enterprise)

## Admin Panel

**Path:** `/dashboard/admin`

Administrative controls (for platform administrators).

### User Management
- View all users
- Manage user credits
- Suspend/activate accounts
- View usage statistics

### System Settings
- Feature flags
- Rate limit configuration
- Provider settings
- Maintenance mode

### Analytics
- Platform-wide usage
- Revenue metrics
- Error rates
- Performance metrics

## Settings

### General Settings

**Path:** `/dashboard/settings`

- Profile information
- Email preferences
- Language and timezone
- Theme (light/dark)

### Security Settings

**Path:** `/dashboard/settings/security`

- Password management
- Two-factor authentication
- Active sessions
- Login history
- Security notifications

#### Two-Factor Authentication
1. Enable 2FA in security settings
2. Scan QR code with authenticator app
3. Enter verification code
4. Save backup codes

### Infrastructure Settings

**Path:** `/dashboard/settings/infrastructure`

Configure custom infrastructure (Enterprise):

- Custom domains
- SSL certificates
- CDN configuration
- Database connections
- Storage backends

## Agent Builder

**Path:** `/dashboard/tools/agent-builder`

Create custom AI agents with specialized behaviors.

### Agent Configuration
```json
{
  "name": "Customer Support Agent",
  "description": "Handles customer inquiries",
  "systemPrompt": "You are a helpful customer support agent...",
  "model": "gpt-4-turbo",
  "tools": ["search", "database", "email"],
  "memory": true,
  "maxTurns": 20
}
```

### Agent Features
- Custom system prompts
- Tool integration
- Memory/context management
- Conversation limits
- Response formatting

## Model Hub

**Path:** `/dashboard/tools/model-hub`

Compare and select AI models.

### Model Comparison
| Model | Provider | Speed | Quality | Cost |
|-------|----------|-------|---------|------|
| GPT-4 Turbo | OpenAI | Fast | Excellent | High |
| Claude 3 Opus | Anthropic | Medium | Excellent | High |
| Llama 2 70B | Local | Slow | Good | Free |
| Mistral 7B | Local | Fast | Good | Free |

### Model Selection
- Filter by capability
- Compare benchmarks
- View pricing
- Test models
- Set defaults

## Profile Page

**Path:** `/dashboard/profile`

Manage your personal profile.

### Profile Information
- Display name
- Avatar
- Bio
- Company/Organization
- Social links

### Account Actions
- Export data
- Delete account
- Switch organizations

## Credits Page

**Path:** `/dashboard/credits`

Manage your credit balance.

### Current Balance
- Available credits
- Monthly allocation
- Bonus credits
- Expiring credits

### Purchase Credits
- Credit packages
- Subscription plans
- Payment history
- Invoices

### Usage History
- Daily usage chart
- Per-tool breakdown
- Cost analysis
- Export reports

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl/Cmd + K` | Quick search |
| `Ctrl/Cmd + /` | Keyboard shortcuts help |
| `Ctrl/Cmd + N` | New generation |
| `Ctrl/Cmd + S` | Save/Submit |
| `Esc` | Close modal/panel |
| `?` | Toggle help |

## Next Steps

- [User Guide](/docs/guides/user-guide) - Getting started with the platform
- [API Keys](/docs/api/api-keys) - Programmatic access
- [Teams](/docs/api/teams) - Team management
- [Credits System](/docs/guides/credits-system) - Understanding credits
