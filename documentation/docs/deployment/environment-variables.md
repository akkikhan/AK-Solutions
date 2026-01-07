---
id: environment-variables
title: Environment Variables
sidebar_label: Environment Variables
---

# Environment Variables

## Required Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `NEXTAUTH_URL` | Application URL | `https://your-domain.com` |
| `NEXTAUTH_SECRET` | Auth encryption key | `generate-random-string` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/primus` |

## AI Provider Variables

| Variable | Provider | Required |
|----------|----------|----------|
| `OLLAMA_BASE_URL` | Ollama | No (default: localhost:11434) |
| `OPENAI_API_KEY` | OpenAI | No |
| `ANTHROPIC_API_KEY` | Anthropic | No |
| `GOOGLE_AI_API_KEY` | Google AI | No |

## OAuth Variables (Optional)

```env
# Google OAuth
GOOGLE_CLIENT_ID=your-client-id
GOOGLE_CLIENT_SECRET=your-client-secret

# GitHub OAuth
GITHUB_CLIENT_ID=your-client-id
GITHUB_CLIENT_SECRET=your-client-secret
```

## Example .env.local

```env
# Core
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key-at-least-32-chars

# Database
MONGODB_URI=mongodb://localhost:27017/primus

# AI Providers
OLLAMA_BASE_URL=http://localhost:11434
OPENAI_API_KEY=sk-your-openai-key
ANTHROPIC_API_KEY=your-anthropic-key
GOOGLE_AI_API_KEY=your-google-key
```

## Generating Secrets

```bash
# Generate NEXTAUTH_SECRET
openssl rand -base64 32
```
