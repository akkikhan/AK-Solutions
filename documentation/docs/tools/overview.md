---
id: overview
title: AI Tools Overview
sidebar_label: Overview
---

# AI Tools Overview

Primus AI Platform includes 20+ AI-powered tools across six categories. Each tool is accessible via the web UI and REST API.

## Tool Categories

### 📝 Text & Content

| Tool | Description | Endpoint |
|------|-------------|----------|
| **Text Generator** | General-purpose text generation | `/api/generate/text` |
| **Code Assistant** | AI-powered coding help | `/tools/code-assistant` |
| **Document Editor** | AI-enhanced document editing | `/tools/document-editor` |

### 🖼️ Image & Visual

| Tool | Description | Endpoint |
|------|-------------|----------|
| **Image Generator** | Create images from text | `/api/generate/image` |
| **Avatar Creator** | Generate AI avatars | `/tools/avatar-creator` |
| **Photo Restoration** | Restore old photos | `/tools/photo-restoration` |

### 🎬 Video

| Tool | Description | Endpoint |
|------|-------------|----------|
| **Video Generator** | Create AI videos | `/api/generate/video` |
| **Video Summarizer** | Summarize video content | `/tools/video-summarizer` |

### 🎵 Audio

| Tool | Description | Endpoint |
|------|-------------|----------|
| **Voice Generator** | Text-to-speech synthesis | `/api/generate/voice` |
| **Podcast Generator** | Create podcast episodes | `/tools/podcast-generator` |
| **Music Production** | AI music creation | `/tools/music-production` |
| **Voice Call** | AI voice calls | `/tools/voice-call` |


### 📊 Productivity

| Tool | Description | Endpoint |
|------|-------------|----------|
| **Presentation Maker** | Create presentations | `/tools/presentation-maker` |
| **Resume Creation** | Build professional resumes | `/tools/resume-creation` |
| **PDF Toolbox** | PDF manipulation tools | `/tools/pdf-toolbox` |
| **Whiteboard** | Collaborative whiteboard | `/tools/whiteboard` |

### 🛠️ Development

| Tool | Description | Endpoint |
|------|-------------|----------|
| **Website Builder** | Create websites | `/tools/website-builder` |
| **Webpage Generator** | Generate web pages | `/tools/webpage-generator` |
| **APK Builder** | Build Android apps | `/tools/apk-builder` |
| **iOS Builder** | Build iOS apps | `/tools/ios-builder` |
| **Component Builder** | React component generation | `/tools/component-builder` |
| **MCP Builder** | Model Context Protocol builder | `/tools/mcp-builder` |
| **Idea Generator** | Generate project ideas | `/tools/idea-generator` |

## Tool Architecture

Each tool follows a consistent architecture:

```
┌────────────────────────────────────────────────────────┐
│                    Tool Page (UI)                       │
│  app/tools/[tool-name]/page.tsx                        │
│  • Input form                                           │
│  • Settings panel                                       │
│  • Output display                                       │
│  • History sidebar                                      │
└────────────────────────────┬───────────────────────────┘
                             │
                             ▼
┌────────────────────────────────────────────────────────┐
│                    API Endpoint                         │
│  app/api/generate/[type]/route.ts                      │
│  • Request validation                                   │
│  • Authentication                                       │
│  • Credit check                                         │
│  • AI provider call                                     │
└────────────────────────────┬───────────────────────────┘
                             │
                             ▼
┌────────────────────────────────────────────────────────┐
│                    AI Provider                          │
│  lib/services/ai-provider.ts                           │
│  • Provider selection                                   │
│  • Fallback handling                                    │
│  • Response formatting                                  │
└────────────────────────────────────────────────────────┘
```

## Common Features

All tools share these features:

### 🔐 Authentication
- Session-based authentication
- API key support for programmatic access

### 💳 Credits System
- Credit-based usage
- Different costs per tool
- Credit top-up available

### 💾 History
- Conversation history
- Output history
- Favorites/bookmarks

### ⚙️ Customization
- Model selection (when available)
- Parameter adjustment
- Output format options

## Tool Usage Patterns

### Via Web UI

1. Navigate to tool page
2. Enter input/prompt
3. Adjust settings
4. Click generate
5. View/download output

### Via API

```bash
# Text Generation
curl -X POST https://your-domain.com/api/generate/text \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"prompt": "Write a haiku about AI"}'

# Image Generation
curl -X POST https://your-domain.com/api/generate/image \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"prompt": "A sunset over mountains", "style": "realistic"}'
```

## Credit Costs

| Tool Category | Credit Cost |
|---------------|-------------|
| Text Generation | 1 credit |
| Image Generation | 5 credits |
| Video Generation | 20 credits |
| Voice Generation | 2 credits |
| Code Assistance | 1 credit |
| Document Tools | 1 credit |

## Next Steps

- [Text Generator](/docs/tools/text-generator)
- [Image Generator](/docs/tools/image-generator)
- [Code Assistant](/docs/tools/code-assistant)
- [API Reference](/docs/api/overview)
