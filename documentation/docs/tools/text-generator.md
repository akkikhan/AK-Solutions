---
id: text-generator
title: Text Generator
sidebar_label: Text Generator
---

# Text Generator

The Text Generator is the core AI text generation tool, supporting multi-turn conversations, streaming responses, and multiple AI models.

## Features

- **Multi-turn conversations** - Maintain context across messages
- **Streaming responses** - Real-time text generation
- **Model selection** - Choose from available AI models
- **System prompts** - Customize AI behavior
- **Temperature control** - Adjust creativity level
- **History management** - Save and revisit conversations

## Web Interface

Access at: `/tools/text-generator`

### Interface Components

| Component | Description |
|-----------|-------------|
| Chat Area | Display conversation history |
| Input Box | Enter your prompts |
| Model Selector | Choose AI model |
| Settings Panel | Adjust parameters |
| History Sidebar | View past conversations |

## API Usage

### Endpoint

```
POST /api/generate/text
```

### Request Body

```json
{
  "prompt": "Your prompt text here",
  "model": "llama2",           // optional
  "temperature": 0.7,          // optional, 0-2
  "maxTokens": 2048,           // optional
  "systemPrompt": "You are a helpful assistant."  // optional
}
```


### Response

```json
{
  "success": true,
  "content": "Generated text response...",
  "provider": "ollama",
  "model": "llama2",
  "latency": 1234,
  "tokens": {
    "prompt": 10,
    "completion": 150,
    "total": 160
  }
}
```

### cURL Example

```bash
curl -X POST http://localhost:3000/api/generate/text \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -d '{
    "prompt": "Explain quantum computing in simple terms",
    "temperature": 0.7,
    "maxTokens": 500
  }'
```

### JavaScript Example

```javascript
const response = await fetch('/api/generate/text', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${apiKey}`
  },
  body: JSON.stringify({
    prompt: 'Write a poem about coding',
    temperature: 0.8
  })
});

const data = await response.json();
console.log(data.content);
```

## Chat Endpoint

For multi-turn conversations:

### Endpoint

```
POST /api/generate/chat
```

### Request Body

```json
{
  "messages": [
    {"role": "system", "content": "You are a helpful coding assistant"},
    {"role": "user", "content": "How do I reverse a string in Python?"},
    {"role": "assistant", "content": "You can use slicing: `string[::-1]`"},
    {"role": "user", "content": "What about in JavaScript?"}
  ],
  "model": "llama2",
  "temperature": 0.7
}
```

## Parameters

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `prompt` | string | required | The input text |
| `messages` | array | - | Chat history (for chat endpoint) |
| `model` | string | auto | AI model to use |
| `temperature` | number | 0.7 | Creativity (0-2) |
| `maxTokens` | number | 2048 | Max output length |
| `topP` | number | 1.0 | Nucleus sampling |
| `topK` | number | 40 | Top-k sampling |
| `systemPrompt` | string | - | System instructions |

## Best Practices

### Writing Good Prompts

1. **Be specific** - Clear, detailed prompts get better results
2. **Provide context** - Include relevant background information
3. **Use examples** - Show the format you want
4. **Iterate** - Refine your prompts based on results

### Example Prompts

**Simple:**
```
Write a haiku about programming.
```

**With context:**
```
You are a senior software engineer. Explain the concept of 
dependency injection to a junior developer who knows Java basics.
```

**With format:**
```
Create a product description for an AI writing assistant.

Format:
- Headline (max 10 words)
- Subheadline (max 20 words)
- 3 bullet points of benefits
- Call to action
```

## Error Handling

| Error Code | Description |
|------------|-------------|
| 400 | Invalid request body |
| 401 | Unauthorized (no/invalid API key) |
| 402 | Insufficient credits |
| 429 | Rate limit exceeded |
| 500 | Internal server error |
| 503 | All AI providers unavailable |

## Related

- [API Overview](/docs/api/overview)
- [AI Providers](/docs/architecture/ai-providers)
- [Credits System](/docs/guides/credits-system)
