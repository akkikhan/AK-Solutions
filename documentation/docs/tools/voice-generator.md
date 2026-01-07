---
id: voice-generator
title: Voice Generator
sidebar_label: Voice Generator
---

# Voice Generator

Convert text to natural-sounding speech with multiple voice options and customization.

## Features

- **Multiple voices** - Male, female, different accents
- **Speed control** - Adjust speaking pace
- **SSML support** - Fine-grained control
- **Multiple formats** - MP3, WAV, OGG

## API Usage

### Endpoint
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
  "audioUrl": "https://example.com/audio/generated.mp3",
  "duration": 3.5,
  "format": "mp3"
}
```

## Available Voices

| Voice | Gender | Accent | Best For |
|-------|--------|--------|----------|
| allison | Female | American | General |
| james | Male | British | Professional |
| emma | Female | British | Narration |
| michael | Male | American | Podcasts |

## Parameters

| Parameter | Type | Default | Range |
|-----------|------|---------|-------|
| `text` | string | required | max 5000 chars |
| `voice` | string | "allison" | see above |
| `speed` | number | 1.0 | 0.5-2.0 |
| `format` | string | "mp3" | mp3, wav, ogg |

## Credit Cost: 2 credits per generation
