---
id: local-ai
title: Local AI / Ollama Integration
sidebar_label: Local AI (Ollama)
---

# Local AI Integration

Run AI models locally using Ollama for privacy-sensitive tasks, offline access, and reduced latency. Primus supports seamless switching between cloud and local providers.

## Overview

Local AI provides:
- **Privacy** - Data never leaves your machine
- **Offline Access** - Work without internet
- **Zero API Costs** - No per-token charges
- **Low Latency** - Faster responses for local models

## Supported Providers

| Provider | Models | Description |
|----------|--------|-------------|
| **Ollama** | LLaMA, Mistral, CodeLLama, Phi, Gemma | Primary local provider |
| **Local Image** | Stable Diffusion | Local image generation |
| **Local Voice** | Whisper, Piper | Local TTS/STT |
| **Local Video** | AnimateDiff | Local video generation |

## Ollama Setup

### Installation

**macOS/Linux:**
```bash
curl -fsSL https://ollama.com/install.sh | sh
```

**Windows:**
Download from [ollama.com/download](https://ollama.com/download)

### Pull Models

```bash
# Text models
ollama pull llama2
ollama pull mistral
ollama pull codellama
ollama pull phi

# Larger models (better quality)
ollama pull llama2:70b
ollama pull mixtral:8x7b
```

### Verify Installation

```bash
# Check Ollama is running
curl http://localhost:11434/api/tags

# Test generation
ollama run llama2 "Hello, how are you?"
```

## API Endpoints

### Ollama Chat

Conversational AI with local models.

```http
POST /api/ollama/chat
Content-Type: application/json

{
  "model": "llama2",
  "messages": [
    { "role": "system", "content": "You are a helpful assistant." },
    { "role": "user", "content": "Explain quantum computing simply." }
  ],
  "options": {
    "temperature": 0.7
  },
  "conversationId": "conv_abc123"
}
```

**Parameters:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `model` | string | Yes | Ollama model name |
| `messages` | array | Yes | Conversation history |
| `options` | object | No | Generation parameters |
| `conversationId` | string | No | Continue existing conversation |

**Response:**

```json
{
  "model": "llama2",
  "conversationId": "conv_abc123",
  "message": {
    "role": "assistant",
    "content": "Quantum computing uses quantum bits (qubits) that can exist in multiple states simultaneously..."
  }
}
```

### Ollama Text Generation

Single-shot text generation.

```http
POST /api/ollama/generate
Content-Type: application/json

{
  "model": "codellama",
  "prompt": "Write a Python function to sort a list using quicksort",
  "options": {
    "temperature": 0.3,
    "max_tokens": 1024
  }
}
```

**Response:**

```json
{
  "model": "codellama",
  "response": "def quicksort(arr):\n    if len(arr) <= 1:\n        return arr\n    pivot = arr[len(arr) // 2]\n    ...",
  "done": true,
  "total_duration": 2500000000,
  "eval_count": 156
}
```

### List Available Models

```http
GET /api/ollama/models
```

**Response:**

```json
{
  "success": true,
  "models": [
    {
      "name": "llama2:latest",
      "size": 3826793472,
      "digest": "78e26419b446",
      "modified_at": "2024-01-15T10:00:00Z"
    },
    {
      "name": "codellama:latest",
      "size": 3826793472,
      "digest": "a47823921c3e",
      "modified_at": "2024-01-14T09:00:00Z"
    }
  ]
}
```

## Local Image Generation

Generate images locally using Stable Diffusion.

```http
POST /api/local/image
Content-Type: application/json

{
  "prompt": "A serene mountain landscape at sunset",
  "negative_prompt": "blurry, low quality",
  "width": 512,
  "height": 512,
  "steps": 30,
  "cfg_scale": 7.5,
  "sampler": "euler_a"
}
```

**Response:**

```json
{
  "success": true,
  "image": "base64-encoded-image...",
  "seed": 12345678,
  "parameters": {
    "steps": 30,
    "cfg_scale": 7.5
  }
}
```

### Setup Local Image Generation

```bash
# Install ComfyUI or Automatic1111
git clone https://github.com/AUTOMATIC1111/stable-diffusion-webui
cd stable-diffusion-webui
./webui.sh --api

# Or use Docker
docker run -d -p 7860:7860 --gpus all \
  ghcr.io/comfyanonymous/comfyui:latest
```

## Local Voice Generation

Text-to-speech and speech-to-text with local models.

### Text to Speech

```http
POST /api/local/voice
Content-Type: application/json

{
  "text": "Hello, this is a test of local voice generation.",
  "voice": "en_US-lessac-medium",
  "speed": 1.0
}
```

**Response:**

```json
{
  "success": true,
  "audio": "base64-encoded-audio...",
  "format": "wav",
  "duration": 3.5
}
```

### Speech to Text

```http
POST /api/local/voice/transcribe
Content-Type: multipart/form-data

audio: [audio file]
language: en
```

**Response:**

```json
{
  "success": true,
  "text": "Hello, this is a test of speech recognition.",
  "confidence": 0.95,
  "segments": [
    { "start": 0.0, "end": 1.5, "text": "Hello," },
    { "start": 1.5, "end": 3.5, "text": "this is a test of speech recognition." }
  ]
}
```

## Local Video Generation

Generate videos with local models.

```http
POST /api/local/video
Content-Type: application/json

{
  "prompt": "A timelapse of flowers blooming",
  "duration": 4,
  "fps": 8,
  "width": 512,
  "height": 512
}
```

**Response:**

```json
{
  "success": true,
  "video": "base64-encoded-video...",
  "format": "mp4",
  "duration": 4,
  "frames": 32
}
```

## Provider Status

Check which local providers are available.

```http
GET /api/providers/status
```

**Response:**

```json
{
  "success": true,
  "providers": {
    "ollama": {
      "available": true,
      "url": "http://localhost:11434",
      "models": ["llama2", "codellama", "mistral"]
    },
    "stable_diffusion": {
      "available": true,
      "url": "http://localhost:7860",
      "models": ["sd_xl_base_1.0", "sdxl_vae"]
    },
    "piper": {
      "available": true,
      "voices": ["en_US-lessac-medium", "en_GB-alba-medium"]
    },
    "whisper": {
      "available": true,
      "models": ["base", "small", "medium"]
    }
  }
}
```

## Configuration

### Environment Variables

```bash
# Ollama
OLLAMA_HOST=http://localhost:11434
OLLAMA_DEFAULT_MODEL=llama2

# Stable Diffusion
SD_API_URL=http://localhost:7860
SD_DEFAULT_MODEL=sd_xl_base_1.0

# Whisper
WHISPER_MODEL=base
WHISPER_DEVICE=cuda

# Piper TTS
PIPER_VOICE=en_US-lessac-medium
```

### Model Recommendations

| Use Case | Recommended Model | VRAM Required |
|----------|-------------------|---------------|
| General chat | llama2:7b | 8GB |
| Advanced reasoning | llama2:70b | 48GB |
| Code generation | codellama:13b | 16GB |
| Fast responses | phi:2.7b | 4GB |
| Multilingual | mistral:7b | 8GB |

## Code Examples

### JavaScript/TypeScript

```typescript
// Chat with local Ollama model
async function chatLocal(message: string, model = 'llama2') {
  const response = await fetch('/api/ollama/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({
      model,
      messages: [
        { role: 'user', content: message }
      ],
      options: { temperature: 0.7 }
    })
  });

  const data = await response.json();
  return data.message.content;
}

// Check available models
async function getLocalModels() {
  const response = await fetch('/api/ollama/models', {
    credentials: 'include'
  });
  return response.json();
}

// Generate image locally
async function generateLocalImage(prompt: string) {
  const response = await fetch('/api/local/image', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({
      prompt,
      width: 512,
      height: 512,
      steps: 30
    })
  });

  const { image } = await response.json();
  return `data:image/png;base64,${image}`;
}
```

### Python

```python
import requests

BASE_URL = 'http://localhost:3000'

def chat_ollama(message, model='llama2'):
    response = requests.post(
        f'{BASE_URL}/api/ollama/chat',
        json={
            'model': model,
            'messages': [{'role': 'user', 'content': message}],
            'options': {'temperature': 0.7}
        }
    )
    return response.json()['message']['content']

def list_models():
    response = requests.get(f'{BASE_URL}/api/ollama/models')
    return response.json()['models']

# Usage
models = list_models()
print(f"Available models: {[m['name'] for m in models]}")

response = chat_ollama("Explain machine learning in simple terms")
print(response)
```

## Fallback Behavior

Primus automatically falls back to cloud providers when local is unavailable:

```typescript
// AI Provider priority (from ai-provider.ts)
const providerPriority = [
  'ollama',      // Try local first
  'anthropic',   // Cloud fallback
  'openai',      // Secondary cloud
  'google'       // Tertiary cloud
];
```

## Troubleshooting

### Ollama Not Connecting

```bash
# Check if Ollama is running
curl http://localhost:11434/api/tags

# Start Ollama service
ollama serve

# Check logs
ollama logs
```

### Out of Memory

```bash
# Use smaller model
ollama run phi  # 2.7B params, ~4GB VRAM

# Or quantized version
ollama run llama2:7b-q4_0  # Quantized, less VRAM
```

### Slow Generation

1. Use a smaller model
2. Reduce `max_tokens`
3. Enable GPU acceleration
4. Close other GPU-intensive applications

## Credit Costs

Local generation uses credits at reduced rates:

| Provider | Credit Cost |
|----------|-------------|
| Ollama Chat | 1 credit |
| Ollama Generate | 1 credit |
| Local Image | 3 credits |
| Local Voice | 1 credit |
| Local Video | 10 credits |

*Note: Compared to cloud providers, local generation uses fewer credits since you provide the compute.*
