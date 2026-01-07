---
id: dashboard-features
title: Dashboard Features
sidebar_label: Dashboard Features
---

# Dashboard Features

Comprehensive guide to the Primus AI Platform dashboard, including all management panels, settings, and enterprise features.

## Dashboard Overview

The dashboard is your central hub for accessing AI tools, managing resources, and configuring the platform.

### Navigation Structure

```
Dashboard
├── Home (/dashboard)
├── Tools
│   ├── Agent Builder
│   └── Model Hub
├── API Keys (/dashboard/api-keys)
├── API Marketplace (/dashboard/api-marketplace)
├── Apps (/dashboard/apps)
├── Clients (/dashboard/clients)
├── Credits (/dashboard/credits)
├── Profile (/dashboard/profile)
├── Settings
│   ├── General (/dashboard/settings)
│   ├── Security (/dashboard/settings/security)
│   └── Infrastructure (/dashboard/settings/infrastructure)
└── Admin (/dashboard/admin) [Admin only]
```

## Dashboard Home

The main dashboard displays:

### Quick Stats
- **Credits Balance** - Available credits and usage
- **Active Tools** - Most used AI tools
- **Recent Activity** - Latest generations
- **Team Overview** - Team usage (if applicable)

### Quick Actions
- New Text Generation
- New Image Generation
- Create Agent
- View API Keys

## API Keys Management

**Path:** `/dashboard/api-keys`

Manage programmatic access to the platform.

### Features

| Feature | Description |
|---------|-------------|
| **Create Keys** | Generate new API keys with custom scopes |
| **View Keys** | See all keys with prefix and usage stats |
| **Revoke Keys** | Disable compromised or unused keys |
| **Copy Prefix** | Quick copy key prefix for identification |

### Key Information Display

```
┌─────────────────────────────────────────────────────────────┐
│ Production API Key                                          │
│ pk_live_8f3d...                     Created: Jan 15, 2024   │
│                                                             │
│ Scopes: generate:all, files:read                            │
│ Last Used: 2 hours ago              Usage: 1,542 requests   │
│                                                             │
│ [Copy Prefix]  [View Details]  [Revoke]                     │
└─────────────────────────────────────────────────────────────┘
```

### Creating a Key

1. Click "Create New Key"
2. Enter a descriptive name
3. Select required scopes
4. Set expiration (optional)
5. Click "Generate"
6. **Copy and save the raw key immediately** (shown only once)

## API Marketplace

**Path:** `/dashboard/api-marketplace`

Discover and configure AI provider integrations.

### Available Providers

| Provider | Capabilities | Status |
|----------|--------------|--------|
| **Anthropic** | Claude models for text | Configurable |
| **OpenAI** | GPT models, DALL-E, Whisper | Configurable |
| **Google AI** | Gemini models | Configurable |
| **Ollama** | Local LLMs | Auto-detect |
| **Stability AI** | Stable Diffusion | Configurable |
| **ElevenLabs** | Voice synthesis | Configurable |
| **Replicate** | Various models | Configurable |

### Provider Configuration

```
┌─────────────────────────────────────────────────────────────┐
│ OpenAI                                              [Active]│
│                                                             │
│ API Key: sk-...xxxx                         [Update Key]    │
│                                                             │
│ Available Models:                                           │
│ ☑ gpt-4-turbo    ☑ gpt-4    ☑ gpt-3.5-turbo               │
│ ☑ dall-e-3       ☑ whisper-1                               │
│                                                             │
│ Monthly Usage: $45.23                    [View Details]     │
└─────────────────────────────────────────────────────────────┘
```

### Setting Provider Priority

Configure fallback order when providers fail:

1. Drag providers to reorder
2. Primary provider tried first
3. Automatic fallback on failure
4. Save configuration

## Apps Management

**Path:** `/dashboard/apps`

Manage AI-generated applications.

### Features

- **View Generated Apps** - List all created apps
- **Download** - Get APK/source code
- **Rebuild** - Regenerate with modifications
- **Delete** - Remove app and files

### App Card

```
┌─────────────────────────────────────────────────────────────┐
│ 📱 My Todo App                                              │
│                                                             │
│ Platform: Android                    Created: Jan 20, 2024  │
│ Package: com.example.todoapp         Size: 4.5 MB           │
│                                                             │
│ [Download APK]  [View Code]  [Rebuild]  [Delete]           │
└─────────────────────────────────────────────────────────────┘
```

## Clients Management

**Path:** `/dashboard/clients`

For agencies and multi-tenant scenarios, manage client accounts.

### Features

- **Add Client** - Create client workspace
- **Client Quota** - Set credit limits per client
- **Usage Reports** - View client activity
- **Billing** - Per-client billing management

### Client Settings

| Setting | Description |
|---------|-------------|
| **Name** | Client organization name |
| **Contact** | Primary contact email |
| **Credit Limit** | Monthly credit allocation |
| **API Access** | Enable/disable API access |
| **Tools Access** | Select available tools |

## Credits Management

**Path:** `/dashboard/credits`

Monitor and manage credit usage.

### Credit Dashboard

```
┌─────────────────────────────────────────────────────────────┐
│ Credit Balance: 3,500                                       │
│ ████████████████████░░░░░░░░░░ 70% used                    │
│                                                             │
│ Plan: Professional          Resets: Feb 1, 2024            │
│ Monthly Allocation: 5,000                                   │
│                                                             │
│ [Buy More Credits]  [Upgrade Plan]  [View History]         │
└─────────────────────────────────────────────────────────────┘
```

### Usage Breakdown

| Tool | Credits Used | Percentage |
|------|--------------|------------|
| Text Generation | 800 | 53% |
| Image Generation | 400 | 27% |
| Voice Generation | 200 | 13% |
| Other | 100 | 7% |

### Purchase Options

- **Subscription Plans** - Monthly credit allocation
- **Credit Packages** - One-time purchases with bonus
- **Enterprise** - Custom pricing

## Profile Settings

**Path:** `/dashboard/profile`

Manage personal account settings.

### Sections

**Personal Information**
- Display name
- Email address
- Profile picture
- Timezone

**Preferences**
- Default AI model
- Response format
- Notification settings
- Theme (light/dark)

**Connected Accounts**
- Google
- GitHub
- Microsoft

## Settings Pages

### General Settings

**Path:** `/dashboard/settings`

| Setting | Description |
|---------|-------------|
| **Company Name** | Organization name |
| **Default Model** | Preferred AI model |
| **Language** | Interface language |
| **Date Format** | Date display format |

### Security Settings

**Path:** `/dashboard/settings/security`

| Setting | Description |
|---------|-------------|
| **Password** | Change password |
| **2FA** | Two-factor authentication |
| **Sessions** | Active sessions |
| **Login History** | Recent logins |

### Infrastructure Settings

**Path:** `/dashboard/settings/infrastructure`

| Setting | Description |
|---------|-------------|
| **Database** | MongoDB connection |
| **Storage** | File storage configuration |
| **Cache** | Redis settings |
| **Logging** | Log level and retention |

## Admin Panel

**Path:** `/dashboard/admin`

*Requires admin role*

### User Management

- View all users
- Edit user roles
- Suspend/activate accounts
- Reset passwords
- View user activity

### System Monitoring

```
┌─────────────────────────────────────────────────────────────┐
│ System Health                                               │
│                                                             │
│ API Response Time: 145ms avg      ████████░░ 80% capacity  │
│ Active Users: 234                 Database: Healthy         │
│ Requests/min: 450                 Cache Hit: 94%           │
│                                                             │
│ [View Detailed Metrics]  [View Logs]  [System Config]      │
└─────────────────────────────────────────────────────────────┘
```

### Platform Configuration

| Config | Description |
|--------|-------------|
| **Registration** | Enable/disable new signups |
| **Default Plan** | Plan for new users |
| **Rate Limits** | Global rate limiting |
| **Maintenance** | Maintenance mode toggle |

### Audit Logs

View all platform activity:

```json
{
  "timestamp": "2024-01-20T15:30:00Z",
  "user": "admin@example.com",
  "action": "user.role.changed",
  "target": "user@example.com",
  "details": {
    "oldRole": "user",
    "newRole": "admin"
  },
  "ip": "192.168.1.1"
}
```

## Agent Builder

**Path:** `/dashboard/tools/agent-builder`

Create and configure custom AI agents.

### Agent Configuration

1. **Basic Info** - Name, description
2. **Model Selection** - Choose AI model
3. **System Prompt** - Define agent behavior
4. **Tools** - Enable capabilities
5. **Parameters** - Temperature, max tokens

### Agent Testing

Built-in chat interface to test agents before deployment.

## Model Hub

**Path:** `/dashboard/tools/model-hub`

Explore and compare available AI models.

### Features

- **Model Browser** - View all available models
- **Comparison** - Side-by-side capability comparison
- **Benchmarks** - Performance metrics
- **Pricing** - Cost per 1K tokens

### Model Categories

| Category | Examples |
|----------|----------|
| **Text** | Claude, GPT-4, LLaMA |
| **Image** | DALL-E 3, Stable Diffusion |
| **Voice** | ElevenLabs, OpenAI TTS |
| **Video** | Runway, Pika |
| **Code** | CodeLLaMA, Codex |

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl+K` | Quick search |
| `Ctrl+N` | New generation |
| `Ctrl+/` | Toggle sidebar |
| `Ctrl+,` | Open settings |
| `Esc` | Close modal |

## Mobile Experience

The dashboard is fully responsive:

- **Collapsible sidebar** on mobile
- **Touch-friendly** controls
- **Swipe gestures** for navigation
- **Optimized layouts** for small screens

## Customization

### Theme Options

- Light mode
- Dark mode
- System preference

### Layout Options

- Compact view
- Comfortable view
- Full-width mode

### Widget Configuration

Customize dashboard home:
- Drag to reorder widgets
- Show/hide sections
- Resize cards
