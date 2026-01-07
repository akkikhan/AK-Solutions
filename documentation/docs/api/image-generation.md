---
id: image-generation
title: Image Generation API
sidebar_label: Image Generation
---

# Image Generation API

## Generate Image

```
POST /api/generate/image
```

### Request
```json
{
  "prompt": "A serene mountain lake at sunset",
  "width": 1024,
  "height": 1024,
  "style": "realistic",
  "quality": "hd",
  "n": 1
}
```

### Response
```json
{
  "success": true,
  "images": [
    {
      "url": "https://example.com/image.png",
      "base64": "iVBORw0KGgo..."
    }
  ],
  "provider": "openai",
  "model": "dall-e-3",
  "latency": 5000
}
```

## Parameters

| Parameter | Type | Default | Options |
|-----------|------|---------|---------|
| prompt | string | required | - |
| width | number | 1024 | 256, 512, 1024, 1792 |
| height | number | 1024 | 256, 512, 1024, 1792 |
| style | string | realistic | realistic, anime, digital-art |
| quality | string | standard | standard, hd |
| n | number | 1 | 1-4 |
