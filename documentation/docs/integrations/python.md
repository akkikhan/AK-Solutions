---
id: python
title: Python Integration
sidebar_label: Python
---

# Python Integration

Integrate Primus AI Platform into your Python applications.

## Installation

```bash
pip install primus-ai
```

## Quick Start

```python
import os
from primus import PrimusAI

client = PrimusAI(api_key=os.environ['PRIMUS_API_KEY'])

result = client.generate(prompt='Write a haiku about coding')
print(result.content)
```

## Text Generation

```python
# Simple generation
result = client.generate(
    prompt='Explain quantum computing',
    temperature=0.7,
    max_tokens=1000
)

print(result.content)
print(f'Provider: {result.provider}')
print(f'Latency: {result.latency}ms')
```

## Chat Conversations

```python
from primus import PrimusChat

chat = PrimusChat(
    api_key=os.environ['PRIMUS_API_KEY'],
    system_prompt='You are a helpful coding assistant.'
)

# Send messages
response1 = chat.send('How do I reverse a string in Python?')
print(response1)

response2 = chat.send('What about using slicing?')
print(response2)

# Get history
print(chat.history)

# Clear history
chat.clear()
```

## Image Generation

```python
result = client.generate_image(
    prompt='A futuristic city at night',
    style='digital-art',
    size='1024x1024',
    quality='hd'
)

print(result.images[0].url)

# Download image
import requests
response = requests.get(result.images[0].url)
with open('generated.png', 'wb') as f:
    f.write(response.content)
```

## Async Support

```python
import asyncio
from primus import AsyncPrimusAI

async def main():
    client = AsyncPrimusAI(api_key=os.environ['PRIMUS_API_KEY'])
    
    result = await client.generate(prompt='Hello, AI!')
    print(result.content)
    
    # Parallel requests
    prompts = ['Write a poem', 'Write a story', 'Write a joke']
    results = await asyncio.gather(*[
        client.generate(prompt=p) for p in prompts
    ])
    
    for result in results:
        print(result.content)

asyncio.run(main())
```

## Flask Integration

```python
from flask import Flask, request, jsonify
from primus import PrimusAI

app = Flask(__name__)
client = PrimusAI(api_key=os.environ['PRIMUS_API_KEY'])

@app.route('/generate', methods=['POST'])
def generate():
    data = request.json
    result = client.generate(prompt=data['prompt'])
    return jsonify({
        'content': result.content,
        'provider': result.provider
    })

if __name__ == '__main__':
    app.run(port=5000)
```

## FastAPI Integration

```python
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from primus import AsyncPrimusAI

app = FastAPI()
client = AsyncPrimusAI(api_key=os.environ['PRIMUS_API_KEY'])

class GenerateRequest(BaseModel):
    prompt: str
    temperature: float = 0.7

@app.post('/generate')
async def generate(request: GenerateRequest):
    try:
        result = await client.generate(
            prompt=request.prompt,
            temperature=request.temperature
        )
        return {'content': result.content}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
```

## Error Handling

```python
from primus import PrimusAI, PrimusError

try:
    result = client.generate(prompt='Hello')
except PrimusError as e:
    if e.code == 'UNAUTHORIZED':
        print('Invalid API key')
    elif e.code == 'INSUFFICIENT_CREDITS':
        print('Not enough credits')
    elif e.code == 'RATE_LIMITED':
        print('Too many requests')
    else:
        print(f'API error: {e.message}')
```

## Streaming Responses

```python
stream = client.generate_stream(
    prompt='Write a long story about AI'
)

for chunk in stream:
    print(chunk, end='', flush=True)
```

## Manual Integration (No SDK)

```python
import requests
import os

class PrimusClient:
    def __init__(self, api_key, base_url='https://your-domain.com/api'):
        self.api_key = api_key
        self.base_url = base_url
    
    def generate(self, prompt, **kwargs):
        response = requests.post(
            f'{self.base_url}/generate/text',
            headers={
                'Authorization': f'Bearer {self.api_key}',
                'Content-Type': 'application/json',
            },
            json={'prompt': prompt, **kwargs}
        )
        response.raise_for_status()
        return response.json()

# Usage
client = PrimusClient(os.environ['PRIMUS_API_KEY'])
result = client.generate('Hello, AI!')
print(result['content'])
```

## Data Classes

```python
from dataclasses import dataclass
from typing import Optional, List

@dataclass
class GenerationResult:
    success: bool
    content: str
    provider: str
    model: str
    latency: int
    tokens: Optional[dict] = None

# Parse API response
result = GenerationResult(**api_response)
```

## Next Steps

- [API Reference](/docs/api/overview)
- [Tutorials](/docs/tutorials/overview)
