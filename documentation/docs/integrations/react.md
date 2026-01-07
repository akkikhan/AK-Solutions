---
id: react
title: React Integration
sidebar_label: React
---

# React Integration

Integrate Primus AI Platform into your React applications.

## Installation

```bash
npm install @primus/react
# or
yarn add @primus/react
```

## Setup Provider

Wrap your app with the Primus provider:

```jsx
// App.jsx
import { PrimusProvider } from '@primus/react';

function App() {
  return (
    <PrimusProvider 
      apiKey={process.env.REACT_APP_PRIMUS_API_KEY}
      baseUrl="https://your-domain.com/api"
    >
      <YourApp />
    </PrimusProvider>
  );
}
```

## Hooks

### usePrimusAI

Main hook for AI operations:

```jsx
import { usePrimusAI } from '@primus/react';

function TextGenerator() {
  const { 
    generate, 
    loading, 
    error, 
    result 
  } = usePrimusAI();

  const handleGenerate = async () => {
    await generate({
      prompt: 'Write a haiku about coding',
      temperature: 0.7,
    });
  };

  return (
    <div>
      <button onClick={handleGenerate} disabled={loading}>
        {loading ? 'Generating...' : 'Generate'}
      </button>
      {error && <p className="error">{error}</p>}
      {result && <p>{result.content}</p>}
    </div>
  );
}
```

### usePrimusChat

For multi-turn conversations:

```jsx
import { usePrimusChat } from '@primus/react';

function ChatInterface() {
  const { 
    messages, 
    sendMessage, 
    loading,
    clearHistory 
  } = usePrimusChat();
  
  const [input, setInput] = useState('');

  const handleSend = async () => {
    if (!input.trim()) return;
    await sendMessage(input);
    setInput('');
  };

  return (
    <div className="chat">
      <div className="messages">
        {messages.map((msg, i) => (
          <div key={i} className={`message ${msg.role}`}>
            {msg.content}
          </div>
        ))}
      </div>
      <input
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyPress={(e) => e.key === 'Enter' && handleSend()}
      />
      <button onClick={handleSend} disabled={loading}>
        Send
      </button>
    </div>
  );
}
```

### usePrimusImage

For image generation:

```jsx
import { usePrimusImage } from '@primus/react';

function ImageGenerator() {
  const { generate, loading, images } = usePrimusImage();

  const handleGenerate = async () => {
    await generate({
      prompt: 'A sunset over mountains',
      style: 'realistic',
      size: '1024x1024',
    });
  };

  return (
    <div>
      <button onClick={handleGenerate} disabled={loading}>
        Generate Image
      </button>
      {images.map((img, i) => (
        <img key={i} src={img.url} alt={`Generated ${i}`} />
      ))}
    </div>
  );
}
```

## Components

### Ready-to-use components:

```jsx
import { 
  ChatWidget, 
  TextGenerator, 
  ImageGenerator 
} from '@primus/react';

function App() {
  return (
    <div>
      <ChatWidget 
        position="bottom-right"
        title="AI Assistant"
      />
      
      <TextGenerator 
        placeholder="Enter your prompt..."
        showHistory={true}
      />
      
      <ImageGenerator 
        styles={['realistic', 'anime', 'digital-art']}
        defaultSize="1024x1024"
      />
    </div>
  );
}
```

## TypeScript

Full TypeScript support:

```tsx
import { usePrimusAI, GenerationResult } from '@primus/react';

interface Props {
  onResult: (result: GenerationResult) => void;
}

const Generator: React.FC<Props> = ({ onResult }) => {
  const { generate, result } = usePrimusAI();
  
  useEffect(() => {
    if (result) onResult(result);
  }, [result, onResult]);
  
  // ...
};
```

## Manual Integration (No SDK)

If you prefer not to use the SDK:

```jsx
// hooks/usePrimusAI.js
import { useState, useCallback } from 'react';

export function usePrimusAI(apiKey) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  const generate = useCallback(async (prompt, options = {}) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch('/api/generate/text', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ prompt, ...options }),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Generation failed');
      }
      
      setResult(data);
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [apiKey]);

  return { generate, loading, error, result };
}
```

## Next Steps

- [Node.js Integration](/docs/integrations/nodejs)
- [API Reference](/docs/api/overview)
