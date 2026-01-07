---
id: ollama
title: Ollama API
sidebar_label: Ollama (Local AI)
---

# Ollama API

Run AI models locally using Ollama integration. Zero data leaves your machine, with full privacy and no API costs.

## Overview

Ollama provides:
- **Local Execution**: Run models on your own hardware
- **Privacy**: No data sent to external servers
- **No API Costs**: Use open-source models for free
- **Offline Mode**: Works without internet connection
- **Model Variety**: Support for Llama, Mistral, CodeLlama, and more

## Prerequisites

1. **Install Ollama**: Download from [ollama.ai](https://ollama.ai)
2. **Pull a Model**: `ollama pull llama2` or `ollama pull mistral`
3. **Start Ollama**: Runs automatically on port 11434

## Configuration

Set the Ollama endpoint in your environment:

```bash
OLLAMA_BASE_URL=http://localhost:11434
```

## Endpoints

### Chat Completion

Generate chat responses using local models.

```http
POST /api/ollama/chat
Content-Type: application/json
```

**Request Body:**

```json
{
  "model": "llama2",
  "messages": [
    {"role": "system", "content": "You are a helpful assistant."},
    {"role": "user", "content": "What is machine learning?"}
  ],
  "options": {
    "temperature": 0.7,
    "top_p": 0.9
  },
  "conversationId": "conv_123"
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `model` | string | Yes | Ollama model name |
| `messages` | array | Yes | Chat message history |
| `options` | object | No | Generation parameters |
| `conversationId` | string | No | Continue existing conversation |

**Response:**

```json
{
  "model": "llama2",
  "conversationId": "conv_123",
  "message": {
    "role": "assistant",
    "content": "Machine learning is a subset of artificial intelligence..."
  }
}
```

### Text Generation

Generate text completions.

```http
POST /api/ollama/generate
Content-Type: application/json
```

**Request Body:**

```json
{
  "model": "mistral",
  "prompt": "Explain quantum computing in simple terms:",
  "options": {
    "temperature": 0.8,
    "max_tokens": 500
  }
}
```

**Response:**

```json
{
  "model": "mistral",
  "response": "Quantum computing uses quantum mechanics principles...",
  "done": true,
  "context": [...],
  "total_duration": 2345678900,
  "eval_count": 150
}
```

### List Models

Get all available local models.

```http
GET /api/ollama/models
```

**Response:**

```json
{
  "success": true,
  "models": [
    {
      "name": "llama2",
      "model": "llama2:latest",
      "modified_at": "2025-01-15T00:00:00Z",
      "size": 3826793472,
      "digest": "sha256:abc123...",
      "details": {
        "format": "gguf",
        "family": "llama",
        "families": ["llama"],
        "parameter_size": "7B",
        "quantization_level": "Q4_0"
      }
    },
    {
      "name": "mistral",
      "model": "mistral:latest",
      "size": 4109865920,
      "details": {
        "parameter_size": "7B",
        "quantization_level": "Q4_0"
      }
    },
    {
      "name": "codellama",
      "model": "codellama:latest",
      "size": 3826793472,
      "details": {
        "parameter_size": "7B",
        "family": "llama"
      }
    }
  ]
}
```

## Supported Models

| Model | Best For | Size |
|-------|----------|------|
| `llama2` | General conversation | 7B |
| `llama2:13b` | Higher quality | 13B |
| `mistral` | Fast, general use | 7B |
| `codellama` | Code generation | 7B |
| `neural-chat` | Conversational | 7B |
| `starling-lm` | Reasoning | 7B |
| `phi` | Lightweight | 2.7B |

## Generation Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `temperature` | float | 0.8 | Randomness (0.0-2.0) |
| `top_p` | float | 0.9 | Nucleus sampling |
| `top_k` | int | 40 | Top-k sampling |
| `max_tokens` | int | 2048 | Max tokens to generate |
| `repeat_penalty` | float | 1.1 | Repetition penalty |
| `seed` | int | - | Random seed for reproducibility |

## Credit Usage

Ollama requests cost **1 credit** each, regardless of model size or token count. This is significantly cheaper than cloud AI providers.

## Error Handling

### Model Not Found

```json
{
  "error": "Model 'unknown-model' not found",
  "suggestion": "Run 'ollama pull unknown-model' or check available models"
}
```

### Ollama Not Running

```json
{
  "error": "Ollama provider not available",
  "status": 503
}
```

### Connection Error

```json
{
  "error": "Failed to connect to Ollama at localhost:11434",
  "suggestion": "Ensure Ollama is running: 'ollama serve'"
}
```

## Integration Example

### With Conversation History

```javascript
// Start a conversation
const response1 = await fetch('/api/ollama/chat', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    model: 'llama2',
    messages: [
      { role: 'user', content: 'What is React?' }
    ]
  })
});

const { conversationId } = await response1.json();

// Continue the conversation
const response2 = await fetch('/api/ollama/chat', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    model: 'llama2',
    messages: [
      { role: 'user', content: 'What is React?' },
      { role: 'assistant', content: 'React is a JavaScript library...' },
      { role: 'user', content: 'How do hooks work?' }
    ],
    conversationId
  })
});
```

### Code Generation with CodeLlama

```javascript
const response = await fetch('/api/ollama/generate', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    model: 'codellama',
    prompt: `Write a Python function that sorts a list using quicksort:

def quicksort(arr):`,
    options: {
      temperature: 0.2,
      max_tokens: 500
    }
  })
});
```

## Comparing Local vs Cloud

| Feature | Ollama (Local) | Cloud APIs |
|---------|----------------|------------|
| Privacy | ✅ Full | ❌ Data sent externally |
| Cost | ✅ 1 credit/request | ❌ 1-20 credits |
| Speed | Varies by hardware | ✅ Consistent |
| Offline | ✅ Yes | ❌ No |
| Model Size | Limited by RAM | ✅ Large models available |
| Quality | Good (7B-13B) | ✅ Best (GPT-4, Claude) |

## Next Steps

- [AI Providers](/docs/architecture/ai-providers) - All available AI providers
- [Model Hub](/docs/guides/model-hub) - Compare and select models
- [Local Setup](/docs/configuration/ai-providers) - Configure local AI
