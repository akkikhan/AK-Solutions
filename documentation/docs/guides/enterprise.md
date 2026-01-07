---
id: enterprise
title: Enterprise Features
sidebar_label: Enterprise
---

# Enterprise Features

Primus AI Platform Enterprise provides advanced capabilities for large organizations including team management, SSO, compliance, audit logging, and custom integrations.

## Overview

Enterprise features include:
- **Multi-Tenant Teams**: Isolated workspaces with shared billing
- **SSO/SAML**: Single sign-on with your identity provider
- **Audit Logging**: Complete activity tracking for compliance
- **Role-Based Access**: Fine-grained permission controls
- **Custom Integrations**: Connect to your internal systems
- **SLA Guarantee**: 99.9% uptime commitment
- **Priority Support**: Dedicated support channels

## Team Management

### Creating Teams

Organizations can create multiple teams for different departments or projects:

```javascript
// Create a new team
const response = await fetch('/api/teams', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    name: 'Engineering Team',
    plan: 'enterprise'
  })
});
```

### Team Structure

```
Organization
├── Engineering Team
│   ├── Owner: CTO
│   ├── Admins: Tech Leads
│   └── Members: Engineers
├── Marketing Team
│   ├── Owner: CMO
│   └── Members: Marketing Staff
└── Research Team
    └── ...
```

### Member Roles

| Role | Permissions |
|------|-------------|
| **Owner** | Full control, billing, delete team |
| **Admin** | Manage members, settings, view logs |
| **Member** | Use tools, consume credits |
| **Viewer** | Read-only access |

## Single Sign-On (SSO)

Enterprise plans support SSO with major identity providers.

### Supported Providers
- Okta
- Azure AD
- Google Workspace
- OneLogin
- PingIdentity
- Custom SAML 2.0

### SSO Configuration

1. Navigate to **Settings > Security > SSO**
2. Select your identity provider
3. Enter your SSO configuration:

```yaml
# Example SAML Configuration
sso:
  provider: okta
  entityId: https://app.primussolutions.ai
  ssoUrl: https://your-org.okta.com/app/xxx/sso/saml
  certificate: |
    -----BEGIN CERTIFICATE-----
    MIIDpDCCA...
    -----END CERTIFICATE-----
  attributeMapping:
    email: user.email
    name: user.displayName
    groups: user.groups
```

4. Configure your IdP with the Primus metadata
5. Test the SSO connection
6. Enable for all users

### Just-In-Time Provisioning

Users are automatically created on first SSO login:

```json
{
  "jitProvisioning": {
    "enabled": true,
    "defaultRole": "member",
    "autoAssignTeam": "team-engineering",
    "groupMapping": {
      "admins": "admin",
      "developers": "member",
      "viewers": "viewer"
    }
  }
}
```

## Audit Logging

Track all platform activities for compliance and security.

### Audit Log Contents

Every action is logged with:
- Timestamp
- User identity
- Action performed
- Resource affected
- IP address
- User agent
- Request details

### Viewing Audit Logs

```http
GET /api/teams/{teamId}/audit?limit=100&action=member.invited
```

### Audit Actions

| Category | Actions |
|----------|---------|
| **Team** | `team.created`, `team.updated`, `team.deleted` |
| **Members** | `member.invited`, `member.joined`, `member.removed`, `member.role_changed` |
| **Settings** | `settings.updated`, `sso.configured`, `security.changed` |
| **Credits** | `credits.purchased`, `credits.used`, `credits.transferred` |
| **API** | `apikey.created`, `apikey.revoked`, `apikey.used` |
| **Generation** | `generation.started`, `generation.completed`, `generation.failed` |

### Log Retention

- **Standard**: 30 days
- **Enterprise**: 1 year
- **Custom**: Up to 7 years (compliance packages)

### Export Logs

```http
POST /api/teams/{teamId}/audit/export
Content-Type: application/json

{
  "format": "csv",
  "startDate": "2025-01-01",
  "endDate": "2025-01-31",
  "actions": ["member.*", "settings.*"]
}
```



## Compliance

### Data Residency

Choose where your data is stored:
- **US**: Default (us-east-1, us-west-2)
- **EU**: GDPR-compliant (eu-west-1, eu-central-1)
- **APAC**: Asia-Pacific (ap-southeast-1)

### Compliance Certifications

- SOC 2 Type II
- GDPR
- HIPAA (Healthcare add-on)
- CCPA
- ISO 27001

### Data Handling

```yaml
compliance:
  dataRetention:
    generations: 90 days
    auditLogs: 365 days
    userProfiles: indefinite
  encryption:
    atRest: AES-256
    inTransit: TLS 1.3
  backup:
    frequency: daily
    retention: 30 days
```

## Custom Integrations

### Webhook Configuration

Receive real-time notifications for platform events:

```http
POST /api/integrations/webhooks
Content-Type: application/json

{
  "url": "https://your-server.com/webhooks/primus",
  "events": [
    "generation.completed",
    "credits.low",
    "member.joined"
  ],
  "secret": "your-webhook-secret"
}
```

### Custom AI Providers

Connect your own AI infrastructure:

```yaml
providers:
  custom-openai:
    type: openai-compatible
    baseUrl: https://your-ai.internal.com/v1
    apiKey: ${CUSTOM_AI_KEY}
    models:
      - name: custom-llm
        contextWindow: 128000
        pricing: 0 # Internal, no cost
```

### Private Endpoints

For enhanced security, connect via:
- AWS PrivateLink
- Azure Private Endpoints
- GCP Private Service Connect

## Advanced Security

### IP Allowlisting

Restrict access to specific IP ranges:

```json
{
  "security": {
    "ipAllowlist": [
      "10.0.0.0/8",
      "192.168.1.0/24",
      "203.0.113.50/32"
    ],
    "blockUnlisted": true
  }
}
```

### Session Management

```json
{
  "sessions": {
    "maxConcurrent": 3,
    "timeout": "8h",
    "requireReauth": ["settings.security", "billing"],
    "mfaRequired": true
  }
}
```

### API Security

- Rate limiting per key
- Request signing
- IP restrictions per key
- Scope limitations

## White-Label Options

### Custom Branding

Replace Primus branding with your own:

```yaml
branding:
  logo: https://your-cdn.com/logo.svg
  favicon: https://your-cdn.com/favicon.ico
  primaryColor: "#0066CC"
  companyName: "Your Company AI"
  supportEmail: support@yourcompany.com
```

### Custom Domain

Host on your domain:
- `ai.yourcompany.com`
- Full SSL certificate management
- Custom CNAME setup

## SLA & Support

### Enterprise SLA

| Metric | Commitment |
|--------|------------|
| Uptime | 99.9% |
| Response Time (P95) | < 500ms |
| Support Response | < 4 hours |
| Incident Resolution | < 24 hours |

### Support Channels

- **Priority Email**: enterprise@primussolutions.ai
- **Slack Connect**: Dedicated channel
- **Phone**: 24/7 hotline
- **Dedicated CSM**: Named customer success manager

### Escalation Path

1. L1: Initial response (< 1 hour)
2. L2: Engineering review (< 4 hours)
3. L3: Senior engineering (< 8 hours)
4. Executive: VP-level escalation (< 24 hours)

## Usage Analytics

### Team Analytics Dashboard

Monitor usage across your organization:

```json
{
  "analytics": {
    "period": "2025-01",
    "totalCredits": 150000,
    "creditsUsed": 87500,
    "activeUsers": 45,
    "topTools": [
      {"tool": "text-generator", "usage": 35000},
      {"tool": "image-generator", "usage": 22000},
      {"tool": "code-assistant", "usage": 18000}
    ],
    "costSavings": "$12,500 vs. direct API calls"
  }
}
```

### Custom Reports

Schedule automated reports:

```yaml
reports:
  - name: Weekly Usage Summary
    frequency: weekly
    recipients: [cto@company.com, finance@company.com]
    format: pdf
    include:
      - usage_by_team
      - cost_breakdown
      - top_users
```

## Getting Enterprise

### Contact Sales

1. Visit [primussolutions.ai/enterprise](https://primussolutions.ai/enterprise)
2. Fill out the contact form
3. Schedule a demo call
4. Receive custom pricing

### Enterprise Evaluation

- 30-day trial with full features
- Dedicated onboarding support
- Custom POC development
- Security review support

## Next Steps

- [Teams API](/docs/api/teams) - Team management API
- [SSO Setup](/docs/configuration/sso) - Configure single sign-on
- [Compliance Guide](/docs/guides/compliance) - Meet regulatory requirements
- [Contact Sales](https://primussolutions.ai/contact) - Get enterprise pricing
