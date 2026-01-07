---
id: workflows
title: Workflows API
sidebar_label: Workflows
---

# Workflows API

Automate complex AI tasks by chaining multiple operations together. Workflows enable multi-step processing, conditional logic, and scheduled execution.

## Overview

Workflows are automated pipelines that combine multiple AI tools and operations. Use cases include content creation pipelines, data processing chains, and scheduled tasks.

## Core Concepts

### Workflow Components

| Component | Description |
|-----------|-------------|
| **Trigger** | What starts the workflow (manual, schedule, webhook) |
| **Steps** | Individual operations to execute |
| **Connections** | Data flow between steps |
| **Conditions** | Logic to control execution paths |
| **Actions** | What happens when workflow completes |

### Workflow States

| State | Description |
|-------|-------------|
| `draft` | Being edited, not executable |
| `active` | Ready to run |
| `paused` | Temporarily disabled |
| `archived` | No longer in use |
| `running` | Currently executing |
| `completed` | Finished successfully |
| `failed` | Execution error |

## Endpoints

### List Workflows

Retrieve all workflows for the authenticated user.

```http
GET /api/workflows
```

**Response:**

```json
{
  "success": true,
  "workflows": [
    {
      "id": "wf_abc123",
      "name": "Blog Post Generator",
      "description": "Generates SEO-optimized blog posts",
      "userId": "user_xyz",
      "teamId": "team_abc",
      "status": "active",
      "trigger": {
        "type": "manual"
      },
      "steps": [
        {
          "id": "step_1",
          "name": "Generate Outline",
          "type": "text_generation"
        },
        {
          "id": "step_2",
          "name": "Write Content",
          "type": "text_generation"
        }
      ],
      "createdAt": "2024-01-15T10:00:00Z",
      "updatedAt": "2024-01-20T15:00:00Z",
      "lastRunAt": "2024-01-20T14:30:00Z",
      "runCount": 42
    }
  ],
  "total": 1
}
```

### Create Workflow

Create a new workflow from scratch or from a template.

```http
POST /api/workflows
Content-Type: application/json

{
  "name": "Content Pipeline",
  "description": "Generate and publish blog content",
  "teamId": "team_abc",
  "templateId": "template_blog"
}
```

**Parameters:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | string | Yes | Workflow name (3-100 characters) |
| `description` | string | No | Brief description |
| `teamId` | string | No | Associate with team |
| `templateId` | string | No | Start from template |

**Response:**

```json
{
  "success": true,
  "workflow": {
    "id": "wf_new456",
    "name": "Content Pipeline",
    "status": "draft",
    "steps": [],
    "createdAt": "2024-01-20T15:30:00Z"
  }
}
```

### Get Workflow Details

Retrieve complete workflow configuration.

```http
GET /api/workflows/:workflowId
```

**Response:**

```json
{
  "success": true,
  "workflow": {
    "id": "wf_abc123",
    "name": "Blog Post Generator",
    "description": "Generates SEO-optimized blog posts",
    "status": "active",
    "trigger": {
      "type": "schedule",
      "schedule": "0 9 * * MON",
      "timezone": "America/New_York"
    },
    "steps": [
      {
        "id": "step_1",
        "name": "Generate Topic Ideas",
        "type": "text_generation",
        "config": {
          "model": "claude-3-sonnet",
          "prompt": "Generate 5 blog topic ideas about {{input.subject}}",
          "temperature": 0.8
        },
        "outputs": ["topics"]
      },
      {
        "id": "step_2",
        "name": "Write Outline",
        "type": "text_generation",
        "config": {
          "model": "claude-3-opus",
          "prompt": "Create a detailed outline for: {{step_1.topics[0]}}",
          "temperature": 0.5
        },
        "outputs": ["outline"]
      },
      {
        "id": "step_3",
        "name": "Generate Content",
        "type": "text_generation",
        "config": {
          "model": "claude-3-opus",
          "prompt": "Write a 1500-word blog post following this outline:\n{{step_2.outline}}",
          "temperature": 0.7
        },
        "outputs": ["content"]
      },
      {
        "id": "step_4",
        "name": "Generate Featured Image",
        "type": "image_generation",
        "config": {
          "prompt": "Professional blog header image for article about {{step_1.topics[0]}}",
          "style": "professional",
          "size": "1200x630"
        },
        "outputs": ["image"]
      }
    ],
    "connections": [
      { "from": "step_1", "to": "step_2" },
      { "from": "step_2", "to": "step_3" },
      { "from": "step_1", "to": "step_4" }
    ],
    "variables": {
      "input.subject": "AI and machine learning"
    },
    "createdAt": "2024-01-15T10:00:00Z"
  }
}
```

### Execute Workflow

Run a workflow with optional input variables.

```http
POST /api/workflows/:workflowId/execute
Content-Type: application/json

{
  "variables": {
    "input.subject": "Sustainable technology"
  },
  "async": true
}
```

**Parameters:**

| Field | Type | Description |
|-------|------|-------------|
| `variables` | object | Override workflow variables |
| `async` | boolean | If true, return immediately with execution ID |

**Response (async=true):**

```json
{
  "success": true,
  "executionId": "exec_xyz789",
  "status": "queued",
  "message": "Workflow execution started"
}
```

**Response (async=false):**

```json
{
  "success": true,
  "executionId": "exec_xyz789",
  "status": "completed",
  "outputs": {
    "topics": ["5 Ways AI is Transforming Sustainability", ...],
    "outline": "# Introduction\n...",
    "content": "# 5 Ways AI is Transforming Sustainability\n\nIn today's world...",
    "image": "https://storage.primus.ai/images/abc123.png"
  },
  "duration": 45200,
  "creditsUsed": 15
}
```

### Get Execution Status

Check workflow execution progress.

```http
GET /api/workflows/executions/:executionId
```

**Response:**

```json
{
  "success": true,
  "execution": {
    "id": "exec_xyz789",
    "workflowId": "wf_abc123",
    "status": "running",
    "progress": {
      "currentStep": "step_3",
      "completedSteps": ["step_1", "step_2"],
      "percentage": 75
    },
    "stepResults": {
      "step_1": {
        "status": "completed",
        "outputs": { "topics": [...] },
        "duration": 2500
      },
      "step_2": {
        "status": "completed",
        "outputs": { "outline": "..." },
        "duration": 5200
      },
      "step_3": {
        "status": "running"
      }
    },
    "startedAt": "2024-01-20T15:30:00Z"
  }
}
```

### List Workflow Templates

Get available workflow templates.

```http
GET /api/workflows/templates
```

**Response:**

```json
{
  "success": true,
  "templates": [
    {
      "id": "template_blog",
      "name": "Blog Post Generator",
      "description": "Generate complete blog posts with images",
      "category": "content",
      "estimatedCredits": 15,
      "steps": 4
    },
    {
      "id": "template_social",
      "name": "Social Media Campaign",
      "description": "Create multi-platform social content",
      "category": "marketing",
      "estimatedCredits": 20,
      "steps": 6
    },
    {
      "id": "template_report",
      "name": "Data Report Generator",
      "description": "Analyze data and generate reports",
      "category": "analysis",
      "estimatedCredits": 10,
      "steps": 3
    }
  ]
}
```

## Step Types

### Text Generation

```json
{
  "type": "text_generation",
  "config": {
    "model": "claude-3-sonnet",
    "prompt": "Your prompt with {{variables}}",
    "systemPrompt": "Optional system instructions",
    "temperature": 0.7,
    "maxTokens": 2048
  }
}
```

### Image Generation

```json
{
  "type": "image_generation",
  "config": {
    "prompt": "Image description",
    "style": "realistic|artistic|anime",
    "size": "1024x1024",
    "quality": "standard|hd"
  }
}
```

### Voice Generation

```json
{
  "type": "voice_generation",
  "config": {
    "text": "{{previous_step.content}}",
    "voice": "alloy|echo|fable|onyx|nova|shimmer",
    "speed": 1.0
  }
}
```

### Condition

```json
{
  "type": "condition",
  "config": {
    "condition": "{{step_1.word_count}} > 1000",
    "onTrue": "step_3",
    "onFalse": "step_4"
  }
}
```

### HTTP Request

```json
{
  "type": "http_request",
  "config": {
    "method": "POST",
    "url": "https://api.example.com/webhook",
    "headers": {
      "Authorization": "Bearer {{secrets.api_key}}"
    },
    "body": {
      "content": "{{step_3.content}}"
    }
  }
}
```

### Email

```json
{
  "type": "email",
  "config": {
    "to": "{{input.email}}",
    "subject": "Your content is ready!",
    "body": "{{step_3.content}}",
    "attachments": ["{{step_4.image}}"]
  }
}
```

## Triggers

### Manual

```json
{
  "type": "manual"
}
```

### Schedule (Cron)

```json
{
  "type": "schedule",
  "schedule": "0 9 * * MON-FRI",
  "timezone": "America/New_York"
}
```

### Webhook

```json
{
  "type": "webhook",
  "webhookId": "wh_abc123",
  "secret": "your-secret-key"
}
```

**Webhook URL:** `https://api.primus.ai/api/workflows/webhook/wh_abc123`

### File Upload

```json
{
  "type": "file_upload",
  "allowedTypes": ["pdf", "docx", "txt"],
  "maxSize": "10MB"
}
```

## Variable Syntax

Use double curly braces for dynamic values:

| Pattern | Description | Example |
|---------|-------------|---------|
| `{{input.name}}` | Input variable | `{{input.subject}}` |
| `{{step_1.output}}` | Previous step output | `{{step_1.topics}}` |
| `{{step_1.output[0]}}` | Array item | `{{step_1.topics[0]}}` |
| `{{secrets.key}}` | Secret value | `{{secrets.api_key}}` |
| `{{env.name}}` | Environment variable | `{{env.DOMAIN}}` |

## Code Examples

### JavaScript/TypeScript

```typescript
// Create and execute a workflow
async function runContentPipeline(subject: string) {
  // Create workflow
  const workflow = await fetch('/api/workflows', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({
      name: `Content for ${subject}`,
      templateId: 'template_blog'
    })
  }).then(r => r.json());

  // Execute with variables
  const execution = await fetch(`/api/workflows/${workflow.workflow.id}/execute`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({
      variables: { 'input.subject': subject },
      async: false
    })
  }).then(r => r.json());

  return execution.outputs;
}

// Usage
const result = await runContentPipeline('AI in Healthcare');
console.log(result.content); // Full blog post
console.log(result.image);   // Featured image URL
```

### Poll for Async Execution

```typescript
async function pollExecution(executionId: string): Promise<any> {
  while (true) {
    const result = await fetch(`/api/workflows/executions/${executionId}`, {
      credentials: 'include'
    }).then(r => r.json());

    if (result.execution.status === 'completed') {
      return result.execution;
    }

    if (result.execution.status === 'failed') {
      throw new Error(result.execution.error);
    }

    // Update progress UI
    console.log(`Progress: ${result.execution.progress.percentage}%`);

    // Wait before next poll
    await new Promise(resolve => setTimeout(resolve, 2000));
  }
}
```

## Error Handling

### Step Errors

When a step fails, you can configure retry behavior:

```json
{
  "id": "step_1",
  "type": "text_generation",
  "config": { ... },
  "errorHandling": {
    "retries": 3,
    "retryDelay": 5000,
    "onError": "continue|stop|skip"
  }
}
```

### Error Responses

| Status | Code | Description |
|--------|------|-------------|
| 400 | `INVALID_WORKFLOW` | Invalid workflow configuration |
| 401 | `UNAUTHORIZED` | Authentication required |
| 402 | `INSUFFICIENT_CREDITS` | Not enough credits for execution |
| 404 | `NOT_FOUND` | Workflow not found |
| 409 | `ALREADY_RUNNING` | Workflow already executing |
| 500 | `EXECUTION_ERROR` | Step execution failed |

## Best Practices

1. **Start Small** - Begin with simple workflows and add complexity
2. **Use Templates** - Leverage pre-built templates for common tasks
3. **Test Thoroughly** - Run with test data before scheduling
4. **Monitor Costs** - Check estimated credits before execution
5. **Handle Errors** - Configure appropriate retry behavior
6. **Document Variables** - Keep track of required inputs
7. **Version Control** - Archive old versions before major changes
