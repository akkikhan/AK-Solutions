---
id: api-integration
title: "Tutorial: API Integration"
sidebar_label: API Integration
---

# Tutorial: API Integration

Learn how to integrate Primus AI Platform API into your applications.

## What You'll Learn

- How to authenticate with the API
- Making your first API call
- Handling responses and errors
- Building a simple integration

## Prerequisites

- Primus AI Platform account
- API key (get from Dashboard → API Keys)
- Basic programming knowledge

## Step 1: Get Your API Key

1. Log in to Primus AI Platform
2. Go to **Dashboard** → **API Keys**
3. Click **"Create New Key"**
4. Give it a name (e.g., "My App")
5. Copy and save the key securely

:::warning
Never expose your API key in client-side code or public repositories!
:::

## Step 2: Make Your First API Call

### Using cURL

```bash
curl -X POST https://your-domain.com/api/generate/text \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "Write a haiku about programming"
  }'
```

### Response

```json
{
  "success": true,
  "content": "Lines of code flow down\nBugs hide in the shadows deep\nCoffee fuels the night",
  "provider": "ollama",
  "model": "llama2",
  "latency": 1234
}
```

## Step 3: Integration Examples

### JavaScript / Node.js

```javascript
// Using fetch (Node.js 18+ or browser)
async function generateText(prompt) {
  const response = await fetch('https://your-domain.com/api/generate/text', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.PRIMUS_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ prompt }),
  });

  if (!response.ok) {
    throw new Error(`API error: ${response.status}`);
  }

  return response.json();
}

// Usage
const result = await generateText('Explain quantum computing');
console.log(result.content);
```

### TypeScript

```typescript
interface GenerationResult {
  success: boolean;
  content: string;
  provider: string;
  model: string;
  latency: number;
}

async function generateText(prompt: string): Promise<GenerationResult> {
  const response = await fetch('https://your-domain.com/api/generate/text', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.PRIMUS_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ prompt }),
  });

  if (!response.ok) {
    throw new Error(`API error: ${response.status}`);
  }

  return response.json();
}
```

### Python

```python
import requests
import os

def generate_text(prompt: str) -> dict:
    response = requests.post(
        'https://your-domain.com/api/generate/text',
        headers={
            'Authorization': f'Bearer {os.environ["PRIMUS_API_KEY"]}',
            'Content-Type': 'application/json',
        },
        json={'prompt': prompt}
    )
    
    response.raise_for_status()
    return response.json()

# Usage
result = generate_text('Write a poem about Python')
print(result['content'])
```

### Python with async

```python
import aiohttp
import asyncio
import os

async def generate_text(prompt: str) -> dict:
    async with aiohttp.ClientSession() as session:
        async with session.post(
            'https://your-domain.com/api/generate/text',
            headers={
                'Authorization': f'Bearer {os.environ["PRIMUS_API_KEY"]}',
                'Content-Type': 'application/json',
            },
            json={'prompt': prompt}
        ) as response:
            response.raise_for_status()
            return await response.json()

# Usage
result = asyncio.run(generate_text('Explain AI'))
print(result['content'])
```


## Step 4: Error Handling

Always handle errors gracefully:

```javascript
async function safeGenerate(prompt) {
  try {
    const response = await fetch('/api/generate/text', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ prompt }),
    });

    const data = await response.json();

    if (!response.ok) {
      switch (response.status) {
        case 401:
          throw new Error('Invalid API key');
        case 402:
          throw new Error('Insufficient credits');
        case 429:
          throw new Error('Rate limit exceeded. Try again later.');
        case 503:
          throw new Error('AI service unavailable');
        default:
          throw new Error(data.error?.message || 'Unknown error');
      }
    }

    return data;
  } catch (error) {
    console.error('Generation failed:', error.message);
    throw error;
  }
}
```

## Step 5: Build a Simple Chat App

Here's a complete example of a simple chat application:

```javascript
// chat-app.js
class PrimusChat {
  constructor(apiKey) {
    this.apiKey = apiKey;
    this.baseUrl = 'https://your-domain.com/api';
    this.messages = [];
  }

  async sendMessage(content) {
    // Add user message to history
    this.messages.push({ role: 'user', content });

    // Call chat API
    const response = await fetch(`${this.baseUrl}/generate/chat`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messages: this.messages,
        temperature: 0.7,
      }),
    });

    const data = await response.json();

    if (data.success) {
      // Add assistant message to history
      this.messages.push({ role: 'assistant', content: data.content });
      return data.content;
    }

    throw new Error(data.error?.message || 'Chat failed');
  }

  clearHistory() {
    this.messages = [];
  }
}

// Usage
const chat = new PrimusChat('your-api-key');

async function main() {
  const response1 = await chat.sendMessage('Hello!');
  console.log('AI:', response1);

  const response2 = await chat.sendMessage('What can you help me with?');
  console.log('AI:', response2);
}

main();
```

## Step 6: Image Generation Integration

```javascript
async function generateImage(prompt, options = {}) {
  const response = await fetch('/api/generate/image', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      prompt,
      width: options.width || 1024,
      height: options.height || 1024,
      style: options.style || 'realistic',
      quality: options.quality || 'standard',
    }),
  });

  const data = await response.json();
  
  if (data.success) {
    return data.images[0].url;
  }
  
  throw new Error(data.error?.message || 'Image generation failed');
}

// Usage
const imageUrl = await generateImage('A sunset over mountains', {
  style: 'digital-art',
  quality: 'hd'
});
console.log('Generated image:', imageUrl);
```

## Best Practices

### 1. Store API Keys Securely

```javascript
// ❌ Bad - hardcoded key
const API_KEY = 'sk-abc123';

// ✅ Good - environment variable
const API_KEY = process.env.PRIMUS_API_KEY;
```

### 2. Implement Retry Logic

```javascript
async function withRetry(fn, maxRetries = 3) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      if (i === maxRetries - 1) throw error;
      await new Promise(r => setTimeout(r, 1000 * (i + 1)));
    }
  }
}

// Usage
const result = await withRetry(() => generateText('Hello'));
```

### 3. Cache Responses

```javascript
const cache = new Map();

async function cachedGenerate(prompt) {
  const cacheKey = prompt.toLowerCase().trim();
  
  if (cache.has(cacheKey)) {
    return cache.get(cacheKey);
  }
  
  const result = await generateText(prompt);
  cache.set(cacheKey, result);
  return result;
}
```

### 4. Rate Limit Your Requests

```javascript
class RateLimiter {
  constructor(requestsPerMinute) {
    this.tokens = requestsPerMinute;
    this.maxTokens = requestsPerMinute;
    setInterval(() => {
      this.tokens = Math.min(this.tokens + 1, this.maxTokens);
    }, 60000 / requestsPerMinute);
  }

  async acquire() {
    while (this.tokens <= 0) {
      await new Promise(r => setTimeout(r, 100));
    }
    this.tokens--;
  }
}

const limiter = new RateLimiter(60); // 60 requests per minute

async function rateLimitedGenerate(prompt) {
  await limiter.acquire();
  return generateText(prompt);
}
```

## What's Next?

- [Build a Chatbot](/docs/tutorials/build-chatbot)
- [Custom AI Tools](/docs/tutorials/custom-tools)
- [API Reference](/docs/api/overview)

---

**Happy coding!** 🚀
