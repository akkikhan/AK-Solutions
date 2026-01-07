---
id: nodejs
title: Node.js Integration
sidebar_label: Node.js
---

# Node.js Integration

Integrate Primus AI Platform into your Node.js applications.

## Installation

```bash
npm install @primus/sdk
# or
yarn add @primus/sdk
```

## Quick Start

```javascript
const { PrimusAI } = require('@primus/sdk');

const client = new PrimusAI({
  apiKey: process.env.PRIMUS_API_KEY,
  baseUrl: 'https://your-domain.com/api', // optional
});

async function main() {
  const result = await client.generate({
    prompt: 'Write a haiku about coding',
  });
  
  console.log(result.content);
}

main();
```

## Text Generation

```javascript
// Simple generation
const result = await client.generate({
  prompt: 'Explain quantum computing',
  temperature: 0.7,
  maxTokens: 1000,
});

console.log(result.content);
console.log(`Provider: ${result.provider}`);
console.log(`Latency: ${result.latency}ms`);
```

## Chat Conversations

```javascript
const { PrimusChat } = require('@primus/sdk');

const chat = new PrimusChat({
  apiKey: process.env.PRIMUS_API_KEY,
  systemPrompt: 'You are a helpful coding assistant.',
});

// Send messages
const response1 = await chat.send('How do I reverse a string in Python?');
console.log(response1);

const response2 = await chat.send('What about JavaScript?');
console.log(response2);

// Get history
console.log(chat.getHistory());

// Clear history
chat.clear();
```

## Image Generation

```javascript
const result = await client.generateImage({
  prompt: 'A futuristic city at night',
  style: 'digital-art',
  size: '1024x1024',
  quality: 'hd',
});

console.log(result.images[0].url);
```

## Voice Generation

```javascript
const result = await client.generateVoice({
  text: 'Hello, welcome to Primus AI Platform!',
  voice: 'allison',
  speed: 1.0,
  format: 'mp3',
});

console.log(result.audioUrl);
```

## Express.js Middleware

```javascript
const express = require('express');
const { primusMiddleware } = require('@primus/sdk');

const app = express();
app.use(express.json());

// Add Primus middleware
app.use(primusMiddleware({
  apiKey: process.env.PRIMUS_API_KEY,
}));

// Access client in routes
app.post('/generate', async (req, res) => {
  const result = await req.primus.generate({
    prompt: req.body.prompt,
  });
  res.json(result);
});

app.listen(3000);
```

## Streaming Responses

```javascript
const stream = await client.generateStream({
  prompt: 'Write a long story about AI',
});

for await (const chunk of stream) {
  process.stdout.write(chunk);
}
```

## Error Handling

```javascript
const { PrimusAI, PrimusError } = require('@primus/sdk');

try {
  const result = await client.generate({ prompt: 'Hello' });
} catch (error) {
  if (error instanceof PrimusError) {
    switch (error.code) {
      case 'UNAUTHORIZED':
        console.error('Invalid API key');
        break;
      case 'INSUFFICIENT_CREDITS':
        console.error('Not enough credits');
        break;
      case 'RATE_LIMITED':
        console.error('Too many requests');
        break;
      default:
        console.error('API error:', error.message);
    }
  } else {
    console.error('Unexpected error:', error);
  }
}
```

## Manual Integration (No SDK)

```javascript
const fetch = require('node-fetch');

class PrimusClient {
  constructor(apiKey, baseUrl = 'https://your-domain.com/api') {
    this.apiKey = apiKey;
    this.baseUrl = baseUrl;
  }

  async generate(options) {
    const response = await fetch(`${this.baseUrl}/generate/text`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(options),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'API error');
    }

    return response.json();
  }
}

// Usage
const client = new PrimusClient(process.env.PRIMUS_API_KEY);
const result = await client.generate({ prompt: 'Hello' });
```

## Next Steps

- [Python Integration](/docs/integrations/python)
- [API Reference](/docs/api/overview)
