---
id: conversations
title: Conversations API
sidebar_label: Conversations
---

# Conversations API

## List Conversations

```
GET /api/conversations
```

### Response
```json
{
  "success": true,
  "conversations": [
    {
      "id": "conv_123",
      "title": "Project Discussion",
      "toolId": "text-generator",
      "createdAt": "2024-01-15T10:30:00Z",
      "updatedAt": "2024-01-15T12:45:00Z"
    }
  ]
}
```

## Create Conversation

```
POST /api/conversations
```

### Request
```json
{
  "title": "New Chat",
  "toolId": "text-generator"
}
```

## Get Conversation

```
GET /api/conversations/:id
```

## Delete Conversation

```
DELETE /api/conversations/:id
```
