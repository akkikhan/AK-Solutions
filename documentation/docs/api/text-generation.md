---
id: text-generation
title: Text Generation API
sidebar_label: Text Generation
---

# Text Generation API

## Generate Text

```
POST /api/generate/text
```

### Request
```json
{
  "prompt": "Write a short story about a robot learning to paint",
  "model": "llama2",
  "temperature": 0.7,
  "maxTokens": 1000,
  "systemPrompt": "You are a creative writer."
}
```

### Response
```json
{
  "success": true,
  "content": "In a small workshop...",
  "provider": "ollama",
  "model": "llama2",
  "latency": 2345,
  "tokens": {
    "prompt": 15,
    "completion": 250,
    "total": 265
  }
}
```

## Chat Completion

```
POST /api/generate/chat
```

### Request
```json
{
  "messages": [
    {"role": "system", "content": "You are a helpful assistant."},
    {"role": "user", "content": "What is machine learning?"}
  ],
  "model": "llama2",
  "temperature": 0.7
}
```

### Response
```json
{
  "success": true,
  "content": "Machine learning is a subset of AI...",
  "provider": "ollama",
  "model": "llama2"
}
```

## Parameters

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| prompt | string | Yes | - | Input text |
| messages | array | No | - | Chat history |
| model | string | No | auto | AI model |
| temperature | number | No | 0.7 | Creativity (0-2) |
| maxTokens | number | No | 2048 | Max output |
| systemPrompt | string | No | - | System instructions |
| topP | number | No | 1.0 | Nucleus sampling |
| topK | number | No | 40 | Top-k sampling |
