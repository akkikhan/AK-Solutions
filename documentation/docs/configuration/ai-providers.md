---
id: ai-providers
title: AI Providers Configuration
sidebar_label: AI Providers
---

# AI Providers Configuration

## Overview

Configure AI providers to enable different AI capabilities in Primus AI Platform.

## Ollama (Local)

### Installation

```bash
# macOS/Linux
curl -fsSL https://ollama.ai/install.sh | sh

# Windows - Download from https://ollama.ai/download
```

### Configuration

```env
OLLAMA_BASE_URL=http://localhost:11434
```

### Pull Models

```bash
ollama pull llama2
ollama pull mistral
ollama pull codellama
```

## OpenAI

1. Get API key from [platform.openai.com](https://platform.openai.com)
2. Add to `.env.local`:

```env
OPENAI_API_KEY=sk-your-key-here
```

## Anthropic (Claude)

1. Get API key from [console.anthropic.com](https://console.anthropic.com)
2. Add to `.env.local`:

```env
ANTHROPIC_API_KEY=your-key-here
```

## Google AI (Gemini)

1. Get API key from [aistudio.google.com](https://aistudio.google.com)
2. Add to `.env.local`:

```env
GOOGLE_AI_API_KEY=your-key-here
```

## Provider Priority

Providers are tried in order:
1. Ollama (local, free)
2. OpenAI
3. Anthropic
4. Google AI
5. Mock (fallback)

For detailed provider information, see [Architecture - AI Providers](/docs/architecture/ai-providers).
