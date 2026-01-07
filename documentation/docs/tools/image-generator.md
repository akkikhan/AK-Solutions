---
id: image-generator
title: Image Generator
sidebar_label: Image Generator
---

# Image Generator

Create stunning AI-generated images from text descriptions. Supports multiple styles, sizes, and output formats.

## Features

- **Text-to-image generation** - Describe what you want to see
- **Style presets** - Realistic, anime, digital art, etc.
- **Size options** - Square, portrait, landscape
- **Quality settings** - Standard or HD
- **Batch generation** - Generate multiple images at once

## Web Interface

Access at: `/tools/image-generator`

## API Usage

### Endpoint

```
POST /api/generate/image
```

### Request Body

```json
{
  "prompt": "A majestic mountain landscape at sunset with snow-capped peaks",
  "style": "realistic",
  "width": 1024,
  "height": 1024,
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
      "url": "https://example.com/generated/image1.png",
      "base64": "iVBORw0KGgo..."
    }
  ],
  "provider": "openai",
  "model": "dall-e-3",
  "latency": 5432
}
```
 |
|-------|-------------|----------|
| 400 | Invalid dimensions | Use supported sizes |
| 402 | Insufficient credits | Top up credits |
| 413 | Prompt too long | Shorten prompt |
| 503 | Provider unavailable | Try again later |

## Credit Cost

| Quality | Cost |
|---------|------|
| Standard | 5 credits |
| HD | 10 credits |

## Related

- [Avatar Creator](/docs/tools/avatar-creator)
- [API Reference](/docs/api/image-generation)
