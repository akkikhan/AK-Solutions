---
id: models
title: Models API
sidebar_label: Models
---

# Models API

## List Models

```
GET /api/models
```

### Response
```json
{
  "success": true,
  "models": [
    {"id": "llama2", "provider": "ollama", "capabilities": ["text"]},
    {"id": "gpt-4", "provider": "openai", "capabilities": ["text", "image"]}
  ]
}
```

## Provider Status

```
GET /api/models/status
```

### Response
```json
{
  "providers": [
    {
      "name": "ollama",
      "available": true,
      "models": ["llama2", "mistral"],
      "capabilities": ["text", "embedding"]
    }
  ]
}
```
