---
id: video-generation
title: Video Generation API
sidebar_label: Video Generation
---

# Video Generation API

## Generate Video

```
POST /api/generate/video
```

### Request
```json
{
  "prompt": "A drone shot flying over a beach",
  "duration": 15,
  "resolution": "1080p",
  "style": "cinematic"
}
```

### Response
```json
{
  "success": true,
  "videoUrl": "https://example.com/video.mp4",
  "thumbnailUrl": "https://example.com/thumb.jpg",
  "duration": 15
}
```
