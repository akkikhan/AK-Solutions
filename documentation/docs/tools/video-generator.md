---
id: video-generator
title: Video Generator
sidebar_label: Video Generator
---

# Video Generator

Create AI-generated videos from text descriptions. Perfect for marketing content, social media, and creative projects.

## Features

- **Text-to-video generation**
- **Multiple durations** (5s, 15s, 30s)
- **Resolution options** (720p, 1080p, 4K)
- **Scene breakdown**
- **Audio generation**

## API Usage

### Endpoint

```
POST /api/generate/video
```

### Request

```json
{
  "prompt": "A drone shot flying over a tropical beach at sunset",
  "duration": 15,
  "resolution": "1080p",
  "style": "cinematic",
  "includeAudio": true
}
```

### Response

```json
{
  "success": true,
  "videoUrl": "https://example.com/videos/generated.mp4",
  "thumbnailUrl": "https://example.com/thumbs/generated.jpg",
  "duration": 15,
  "scenes": [
    {"timestamp": 0, "description": "Opening aerial shot"},
    {"timestamp": 5, "description": "Beach panorama"},
    {"timestamp": 10, "description": "Sunset closeup"}
  ]
}
```

## Parameters

| Parameter | Type | Default | Options |
|-----------|------|---------|---------|
| `prompt` | string | required | - |
| `duration` | number | 15 | 5, 15, 30 |
| `resolution` | string | "1080p" | 720p, 1080p, 4k |
| `style` | string | "cinematic" | cinematic, documentary, commercial |
| `includeAudio` | boolean | false | - |

## Credit Cost

| Duration | Cost |
|----------|------|
| 5 seconds | 10 credits |
| 15 seconds | 20 credits |
| 30 seconds | 40 credits |
