---
id: overview
title: Integrations Overview
sidebar_label: Overview
---

# Integrations

Integrate Primus AI Platform with your favorite tools and frameworks.

## Official Integrations

| Integration | Status | Description |
|-------------|--------|-------------|
| [React](/docs/integrations/react) | ✅ Ready | React hooks and components |
| [Node.js](/docs/integrations/nodejs) | ✅ Ready | Node.js SDK |
| [Python](/docs/integrations/python) | ✅ Ready | Python client library |
| Next.js | ✅ Built-in | Native support |
| Express.js | ✅ Ready | Middleware and utilities |

## Quick Integration

### React

```jsx
import { usePrimusAI } from '@primus/react';

function ChatComponent() {
  const { generate, loading } = usePrimusAI();
  
  const handleGenerate = async () => {
    const result = await generate('Hello, AI!');
    console.log(result);
  };
  
  return <button onClick={handleGenerate}>Generate</button>;
}
```

### Node.js

```javascript
const { PrimusAI } = require('@primus/sdk');

const client = new PrimusAI({ apiKey: process.env.PRIMUS_API_KEY });

const result = await client.generate({ prompt: 'Hello, AI!' });
console.log(result.content);
```

### Python

```python
from primus import PrimusAI

client = PrimusAI(api_key=os.environ['PRIMUS_API_KEY'])

result = client.generate(prompt='Hello, AI!')
print(result.content)
```

## Community Integrations

Community-maintained integrations:

- **Slack Bot** - AI assistant in Slack
- **Discord Bot** - AI assistant in Discord
- **VS Code Extension** - AI in your editor
- **Chrome Extension** - AI anywhere on the web

## Build Your Own

See our [API Reference](/docs/api/overview) to build custom integrations.
