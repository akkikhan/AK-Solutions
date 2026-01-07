---
id: agents
title: Agents API
sidebar_label: Agents
---

# Agents API

Create and manage custom AI agents with specialized behaviors, tools, and configurations. Agents extend Claude's capabilities with custom system prompts, tool access, and fine-tuned parameters.

## Overview

Agents are reusable AI configurations that encapsulate:
- **System prompts** - Define agent personality and behavior
- **Model selection** - Choose the underlying AI model
- **Tools** - Enable specific capabilities
- **Parameters** - Temperature, max tokens, etc.

## Use Cases

- **Customer Support Agent** - Trained on your documentation
- **Code Review Agent** - Specialized for code analysis
- **Writing Assistant** - Tuned for specific writing styles
- **Data Analyst** - Configured for analytical tasks
- **Domain Expert** - Pre-loaded with industry knowledge

## Endpoints

### List Agents

Retrieve all agents created by the authenticated user.

```http
GET /api/agents
```

**Response:**

```json
{
  "success": true,
  "agents": [
    {
      "_id": "agent_abc123",
      "userId": "user_xyz",
      "name": "Customer Support",
      "description": "Friendly support agent for product questions",
      "modelName": "claude-3-sonnet",
      "systemPrompt": "You are a helpful customer support agent...",
      "tools": ["search_docs", "create_ticket"],
      "temperature": 0.7,
      "maxTokens": 2048,
      "createdAt": "2024-01-15T10:00:00Z",
      "updatedAt": "2024-01-20T15:00:00Z"
    }
  ]
}
```

### Create Agent

Create a new agent configuration.

```http
POST /api/agents
Content-Type: application/json

{
  "name": "Code Reviewer",
  "description": "Expert code review assistant",
  "model": "claude-3-opus",
  "systemPrompt": "You are an expert code reviewer. Focus on:\n1. Code quality and best practices\n2. Security vulnerabilities\n3. Performance optimizations\n4. Maintainability and readability\n\nProvide constructive feedback with specific suggestions.",
  "tools": ["analyze_code", "search_docs"],
  "temperature": 0.3,
  "maxTokens": 4096
}
```

**Parameters:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | string | Yes | Agent name (3-50 characters) |
| `description` | string | No | Brief description of agent purpose |
| `model` | string | Yes | AI model to use |
| `systemPrompt` | string | No | Custom system instructions |
| `tools` | array | No | Enabled tool identifiers |
| `temperature` | number | No | Response randomness (0-1, default: 0.7) |
| `maxTokens` | number | No | Max response length (default: 2048) |

**Response:**

```json
{
  "success": true,
  "agent": {
    "_id": "agent_new456",
    "userId": "user_xyz",
    "name": "Code Reviewer",
    "description": "Expert code review assistant",
    "modelName": "claude-3-opus",
    "systemPrompt": "You are an expert code reviewer...",
    "tools": ["analyze_code", "search_docs"],
    "temperature": 0.3,
    "maxTokens": 4096,
    "createdAt": "2024-01-20T15:30:00Z",
    "updatedAt": "2024-01-20T15:30:00Z"
  }
}
```

### Update Agent

Modify an existing agent configuration.

```http
POST /api/agents
Content-Type: application/json

{
  "id": "agent_abc123",
  "name": "Customer Support Pro",
  "description": "Enhanced support agent",
  "model": "claude-3-opus",
  "systemPrompt": "You are a senior customer support specialist...",
  "tools": ["search_docs", "create_ticket", "escalate"],
  "temperature": 0.5,
  "maxTokens": 3000
}
```

**Note:** Include the `id` field to update an existing agent.

**Response:**

```json
{
  "success": true,
  "agent": {
    "_id": "agent_abc123",
    "name": "Customer Support Pro",
    "updatedAt": "2024-01-20T16:00:00Z"
  }
}
```

### Delete Agent

Remove an agent configuration.

```http
DELETE /api/agents?id=agent_abc123
```

**Response:**

```json
{
  "success": true,
  "message": "Agent deleted"
}
```

## Available Models

| Model | Description | Best For |
|-------|-------------|----------|
| `claude-3-opus` | Most capable | Complex reasoning, analysis |
| `claude-3-sonnet` | Balanced | General tasks, conversation |
| `claude-3-haiku` | Fastest | Quick responses, simple tasks |
| `llama2` | Local (Ollama) | Privacy-sensitive tasks |
| `mistral` | Local (Ollama) | Fast local inference |
| `codellama` | Local (Ollama) | Code-focused tasks |

## Available Tools

| Tool ID | Description |
|---------|-------------|
| `search_docs` | Search knowledge base |
| `analyze_code` | Code analysis and review |
| `create_ticket` | Create support tickets |
| `send_email` | Send email notifications |
| `web_search` | Search the web |
| `file_operations` | Read/write files |
| `database_query` | Query databases |
| `api_call` | Make external API calls |

## System Prompt Best Practices

### Structure

```text
# Role Definition
You are [role description]...

# Core Responsibilities
1. [Responsibility 1]
2. [Responsibility 2]

# Guidelines
- [Guideline 1]
- [Guideline 2]

# Response Format
[How to structure responses]

# Constraints
- [What NOT to do]
```

### Example: Technical Writer Agent

```text
You are a technical documentation expert specializing in API documentation.

## Your Responsibilities:
1. Write clear, concise documentation
2. Include practical code examples
3. Explain complex concepts simply
4. Maintain consistent formatting

## Style Guidelines:
- Use active voice
- Keep sentences under 25 words
- Include code examples for every endpoint
- Use tables for structured data

## Response Format:
Always structure documentation with:
- Overview section
- Parameters table
- Code examples (multiple languages)
- Error handling section

## Constraints:
- Never assume prior knowledge
- Don't use jargon without explanation
- Always include error responses
```

## Temperature Settings

| Value | Behavior | Use Cases |
|-------|----------|-----------|
| 0.0-0.3 | Deterministic, focused | Code review, data analysis |
| 0.4-0.6 | Balanced creativity | General assistance |
| 0.7-0.9 | Creative, varied | Writing, brainstorming |
| 1.0 | Maximum creativity | Creative writing, ideation |

## Code Examples

### JavaScript/TypeScript

```typescript
// Create a custom agent
async function createAgent(config: {
  name: string;
  model: string;
  systemPrompt: string;
  tools?: string[];
  temperature?: number;
}) {
  const response = await fetch('/api/agents', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(config)
  });

  const data = await response.json();
  
  if (!data.success) {
    throw new Error(data.error);
  }
  
  return data.agent;
}

// Example: Create a code review agent
const codeReviewAgent = await createAgent({
  name: 'Code Review Expert',
  model: 'claude-3-opus',
  systemPrompt: `You are an expert code reviewer. Analyze code for:
    - Bugs and potential issues
    - Security vulnerabilities
    - Performance problems
    - Best practices violations
    
    Provide specific, actionable feedback with code examples.`,
  tools: ['analyze_code'],
  temperature: 0.3
});
```

### Using an Agent

```typescript
// Chat with a specific agent
async function chatWithAgent(agentId: string, message: string) {
  const response = await fetch('/api/generate/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({
      agentId,
      message,
      conversationId: 'conv_xxx' // Optional: continue conversation
    })
  });

  return response.json();
}

// Example usage
const result = await chatWithAgent(
  codeReviewAgent._id,
  'Review this function:\n```javascript\nfunction add(a, b) { return a + b; }\n```'
);

console.log(result.data.response);
```

### Python

```python
import requests

BASE_URL = 'https://api.primus.ai'
API_KEY = 'pk_live_xxx'

def create_agent(name, model, system_prompt, tools=None, temperature=0.7):
    response = requests.post(
        f'{BASE_URL}/api/agents',
        headers={
            'Authorization': f'Bearer {API_KEY}',
            'Content-Type': 'application/json'
        },
        json={
            'name': name,
            'model': model,
            'systemPrompt': system_prompt,
            'tools': tools or [],
            'temperature': temperature
        }
    )
    return response.json()

# Create a data analyst agent
analyst = create_agent(
    name='Data Analyst',
    model='claude-3-sonnet',
    system_prompt='''You are a data analysis expert. When given data:
    1. Identify patterns and trends
    2. Calculate relevant statistics
    3. Provide actionable insights
    4. Suggest visualizations''',
    tools=['database_query'],
    temperature=0.3
)

print(f"Created agent: {analyst['agent']['_id']}")
```

## Agent Templates

### Customer Support

```json
{
  "name": "Customer Support",
  "model": "claude-3-sonnet",
  "systemPrompt": "You are a friendly, professional customer support agent for [Company]. Help users with product questions, troubleshooting, and account issues. Always be empathetic and solution-focused. If you cannot resolve an issue, offer to escalate.",
  "tools": ["search_docs", "create_ticket"],
  "temperature": 0.7,
  "maxTokens": 2048
}
```

### Technical Writer

```json
{
  "name": "Technical Writer",
  "model": "claude-3-opus",
  "systemPrompt": "You are a technical documentation expert. Write clear, comprehensive documentation with examples. Use proper formatting, include code samples, and explain concepts thoroughly.",
  "tools": ["search_docs", "analyze_code"],
  "temperature": 0.4,
  "maxTokens": 4096
}
```

### Security Analyst

```json
{
  "name": "Security Analyst",
  "model": "claude-3-opus",
  "systemPrompt": "You are a cybersecurity expert. Analyze code and configurations for security vulnerabilities. Reference OWASP guidelines. Provide severity ratings and remediation steps.",
  "tools": ["analyze_code", "web_search"],
  "temperature": 0.2,
  "maxTokens": 4096
}
```

## Error Responses

| Status | Code | Description |
|--------|------|-------------|
| 400 | `INVALID_REQUEST` | Missing name or model |
| 401 | `UNAUTHORIZED` | Authentication required |
| 404 | `AGENT_NOT_FOUND` | Agent ID not found |
| 403 | `ACCESS_DENIED` | Cannot modify another user's agent |
| 500 | `INTERNAL_ERROR` | Server error |

## Best Practices

1. **Specific System Prompts** - Be detailed about expected behavior
2. **Appropriate Temperature** - Lower for factual, higher for creative
3. **Limit Tools** - Only enable tools the agent needs
4. **Test Thoroughly** - Verify agent behavior before production
5. **Version Control** - Track system prompt changes
6. **Monitor Usage** - Review agent performance regularly
