---
id: teams
title: Teams API
sidebar_label: Teams
---

# Teams API

The Teams API enables enterprise-grade team collaboration with role-based access control, audit logging, and usage tracking.

## Overview

Teams allow organizations to share resources, manage members, and track usage across multiple users. Each team has an owner, members with roles, and configurable settings.

## Authentication

All team endpoints require authentication via session cookie or API key with appropriate scopes.

```bash
# Session-based (cookie)
Cookie: auth-token=<token>; auth-provider=<provider>

# API key (requires teams:read or teams:manage scope)
Authorization: Bearer pk_live_xxxxxxxxxxxx
```

## Endpoints

### List User's Teams

Retrieve all teams the authenticated user belongs to.

```http
GET /api/teams
```

**Response:**

```json
{
  "success": true,
  "teams": [
    {
      "id": "team_abc123",
      "name": "Engineering",
      "ownerId": "user_xyz",
      "plan": "professional",
      "members": [
        {
          "userId": "user_xyz",
          "email": "owner@example.com",
          "role": "owner",
          "joinedAt": "2024-01-15T10:00:00Z"
        }
      ],
      "settings": {
        "allowMemberInvites": true,
        "defaultCreditsPerMember": 500
      },
      "createdAt": "2024-01-15T10:00:00Z"
    }
  ]
}
```

### Create Team

Create a new team. The authenticated user becomes the owner.

```http
POST /api/teams
Content-Type: application/json

{
  "name": "Engineering Team",
  "plan": "professional"
}
```

**Parameters:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | string | Yes | Team name (3-50 characters) |
| `plan` | string | No | Subscription plan (`free`, `starter`, `professional`, `enterprise`) |

**Response:**

```json
{
  "success": true,
  "team": {
    "id": "team_new123",
    "name": "Engineering Team",
    "ownerId": "user_xyz",
    "ownerEmail": "owner@example.com",
    "plan": "professional",
    "members": [],
    "createdAt": "2024-01-20T15:30:00Z"
  }
}
```

### Get Team Details

Retrieve detailed information about a specific team.

```http
GET /api/teams/:teamId
```

**Access Control:** User must be team owner or member.

**Response:**

```json
{
  "success": true,
  "team": {
    "id": "team_abc123",
    "name": "Engineering",
    "description": "Core engineering team",
    "ownerId": "user_xyz",
    "plan": "professional",
    "members": [
      {
        "userId": "user_xyz",
        "email": "owner@example.com",
        "name": "John Doe",
        "role": "owner",
        "joinedAt": "2024-01-15T10:00:00Z"
      },
      {
        "userId": "user_abc",
        "email": "dev@example.com",
        "name": "Jane Smith",
        "role": "admin",
        "joinedAt": "2024-01-16T09:00:00Z"
      }
    ],
    "settings": {
      "allowMemberInvites": true,
      "defaultCreditsPerMember": 500,
      "requireApproval": false
    },
    "metadata": {
      "department": "Technology",
      "costCenter": "ENG-001"
    },
    "createdAt": "2024-01-15T10:00:00Z",
    "updatedAt": "2024-01-20T14:00:00Z"
  }
}
```

### Update Team

Update team settings, name, or metadata.

```http
PATCH /api/teams/:teamId
Content-Type: application/json

{
  "name": "Engineering Team - Updated",
  "description": "Updated description",
  "settings": {
    "allowMemberInvites": false
  },
  "metadata": {
    "department": "R&D"
  }
}
```

**Access Control:** Requires `owner` or `admin` role.

**Response:**

```json
{
  "success": true,
  "team": {
    "id": "team_abc123",
    "name": "Engineering Team - Updated",
    "description": "Updated description",
    "settings": {
      "allowMemberInvites": false
    },
    "updatedAt": "2024-01-20T16:00:00Z"
  }
}
```

### Delete Team

Permanently delete a team and all associated data.

```http
DELETE /api/teams/:teamId
```

**Access Control:** Only team owner can delete.

**Response:**

```json
{
  "success": true,
  "message": "Team deleted"
}
```

## Team Members

### List Members

```http
GET /api/teams/:teamId/members
```

**Response:**

```json
{
  "success": true,
  "members": [
    {
      "userId": "user_xyz",
      "email": "owner@example.com",
      "name": "John Doe",
      "role": "owner",
      "credits": 1000,
      "joinedAt": "2024-01-15T10:00:00Z"
    }
  ],
  "total": 1
}
```

### Add Member

```http
POST /api/teams/:teamId/members
Content-Type: application/json

{
  "email": "newmember@example.com",
  "role": "member"
}
```

**Roles:**
- `owner` - Full control (one per team)
- `admin` - Manage members and settings
- `member` - Use team resources

**Response:**

```json
{
  "success": true,
  "invitation": {
    "id": "inv_abc123",
    "email": "newmember@example.com",
    "role": "member",
    "status": "pending",
    "expiresAt": "2024-01-27T15:30:00Z"
  }
}
```

### Remove Member

```http
DELETE /api/teams/:teamId/members/:userId
```

**Response:**

```json
{
  "success": true,
  "message": "Member removed"
}
```

## Usage Tracking

### Get Team Usage

```http
GET /api/teams/:teamId/usage
```

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `period` | string | `day`, `week`, `month`, `year` |
| `startDate` | string | ISO date for custom range |
| `endDate` | string | ISO date for custom range |

**Response:**

```json
{
  "success": true,
  "usage": {
    "period": "month",
    "totalCredits": 5000,
    "usedCredits": 1250,
    "remainingCredits": 3750,
    "byMember": [
      {
        "userId": "user_xyz",
        "email": "owner@example.com",
        "creditsUsed": 800
      }
    ],
    "byTool": [
      { "tool": "text-generator", "credits": 500 },
      { "tool": "image-generator", "credits": 400 },
      { "tool": "voice-generator", "credits": 350 }
    ]
  }
}
```

## Audit Logs

### Get Audit Logs

```http
GET /api/teams/:teamId/audit
```

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `action` | string | Filter by action type |
| `userId` | string | Filter by user |
| `limit` | number | Max results (default: 50) |
| `offset` | number | Pagination offset |

**Response:**

```json
{
  "success": true,
  "logs": [
    {
      "id": "log_abc123",
      "teamId": "team_abc123",
      "userId": "user_xyz",
      "userEmail": "owner@example.com",
      "action": "team.updated",
      "resource": "team",
      "resourceId": "team_abc123",
      "details": {
        "name": "New Team Name"
      },
      "ipAddress": "192.168.1.1",
      "userAgent": "Mozilla/5.0...",
      "timestamp": "2024-01-20T15:30:00Z"
    }
  ],
  "total": 150
}
```

**Available Actions:**
- `team.created` - Team was created
- `team.updated` - Team settings changed
- `team.deleted` - Team was deleted
- `member.added` - Member joined
- `member.removed` - Member removed
- `member.role_changed` - Member role updated
- `api_key.created` - API key created
- `api_key.deleted` - API key deleted

## Error Responses

| Status | Code | Description |
|--------|------|-------------|
| 400 | `INVALID_REQUEST` | Missing or invalid parameters |
| 401 | `UNAUTHORIZED` | Authentication required |
| 403 | `FORBIDDEN` | Insufficient permissions |
| 404 | `NOT_FOUND` | Team not found |
| 409 | `CONFLICT` | Member already exists |

## Code Examples

### JavaScript/TypeScript

```typescript
// Create a team
const response = await fetch('/api/teams', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  credentials: 'include',
  body: JSON.stringify({
    name: 'My Team',
    plan: 'professional'
  })
});

const { team } = await response.json();
console.log('Created team:', team.id);
```

### Python

```python
import requests

# List teams
response = requests.get(
    'https://api.primus.ai/api/teams',
    headers={'Authorization': 'Bearer pk_live_xxx'}
)

teams = response.json()['teams']
for team in teams:
    print(f"Team: {team['name']} ({team['id']})")
```

## Best Practices

1. **Use audit logs** - Monitor team activity for security
2. **Set credit limits** - Prevent overspending per member
3. **Role separation** - Use admin role for managers, member for regular users
4. **Regular reviews** - Periodically review member access
