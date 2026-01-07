---
id: voice-generation
title: Voice Generation API
sidebar_label: Voice Generation
---

# Voice Generation API

## Generate Speech

```
POST /api/generate/voice
```

### Request
```json
{
  "text": "Hello, welcome to Primus AI Platform!",
  "voice": "allison",
  "speed": 1.0,
  "format": "mp3"
}
```

### Response
```json
{
  "success": true,
  "audioUrl": "https://example.com/audio.mp3",
  "audioBase64": "SUQzBAAAAAAAI1RTRU...",
  "duration": 3.5,
  "format": "mp3"
}
```

## Parameters

| Parameter | Type | Default | Options |
|-----------|------|---------|---------|
| text | string | required | max 5000 chars |
| voice | string | allison | allison, james, emma, michael |
| speed | number | 1.0 | 0.5-2.0 |
| format | string | mp3 | mp3, wav, ogg |
