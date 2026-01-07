---
id: getting-started
title: Getting Started
sidebar_label: 🚀 Getting Started
---

# Getting Started with Primus AI Platform

This guide will help you set up the Primus AI Platform locally in under 10 minutes.

## Prerequisites

Before you begin, ensure you have the following installed:

| Requirement | Version | Check Command |
|-------------|---------|---------------|
| Node.js | 18.0+ | `node --version` |
| npm | 9.0+ | `npm --version` |
| Git | 2.0+ | `git --version` |
| MongoDB | 6.0+ | `mongod --version` |

### Optional (for AI features)
- **Ollama** - For local AI models ([Install Ollama](https://ollama.ai))
- **Docker** - For containerized deployment

## Installation

### Step 1: Clone the Repository

```bash
git clone https://github.com/primus-solutions/primus-ai-platform.git
cd primus-solution/primus-ai-platform
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Configure Environment Variables

Create a `.env.local` file in the `primus-ai-platform` directory:

```bash
cp .env.example .env.local
```

Edit `.env.local` with your configuration:

```env
# Application
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key-here

# Database
MONGODB_URI=mongodb://localhost:27017/primus

# AI Providers (Optional - enables real AI)
OPENAI_API_KEY=sk-your-openai-key
ANTHROPIC_API_KEY=your-anthropic-key
GOOGLE_AI_API_KEY=your-google-ai-key

# Ollama (Local AI - no API key needed)
OLLAMA_BASE_URL=http://localhost:11434
```

### Step 4: Start MongoDB

```bash
# Using Docker
docker run -d -p 27017:27017 --name mongodb mongo:latest

# Or if MongoDB is installed locally
mongod --dbpath /path/to/data
```

### Step 5: Start the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Quick Test

### Demo Account

For quick testing, use the demo credentials:

```
Email: demo@primussolutions.ai
Password: demo123
```

### Test the API

```bash
# Health check
curl http://localhost:3000/api/health

# Generate text (requires authentication)
curl -X POST http://localhost:3000/api/generate/text \
  -H "Content-Type: application/json" \
  -d '{"prompt": "Hello, AI!"}'
```

## Setting Up AI Providers

### Option A: Ollama (Recommended for Local Development)

Ollama allows you to run AI models locally without API keys:

```bash
# Install Ollama
curl -fsSL https://ollama.ai/install.sh | sh

# Pull a model
ollama pull llama2

# Verify Ollama is running
curl http://localhost:11434/api/tags
```

### Option B: OpenAI

1. Get an API key from [OpenAI Platform](https://platform.openai.com)
2. Add to `.env.local`:
```env
OPENAI_API_KEY=sk-your-key-here
```

### Option C: Anthropic (Claude)

1. Get an API key from [Anthropic Console](https://console.anthropic.com)
2. Add to `.env.local`:
```env
ANTHROPIC_API_KEY=your-key-here
```

## Project Structure Overview

```
primus-ai-platform/
├── app/                    # Next.js App Router
│   ├── (auth)/            # Auth pages (login, register)
│   ├── (dashboard)/       # Dashboard pages
│   ├── api/               # API routes (40+ endpoints)
│   └── tools/             # AI tool pages
├── components/            # React components
├── lib/                   # Core libraries
│   ├── services/          # Business logic
│   ├── models/            # MongoDB schemas
│   └── store/             # Zustand stores
└── public/                # Static assets
```

## What's Next?

Now that you have the platform running, explore:

1. **[Architecture Overview](/docs/architecture/overview)** - Understand how the system works
2. **[AI Tools Guide](/docs/tools/overview)** - Explore the 20+ AI tools
3. **[API Reference](/docs/api/overview)** - Build integrations
4. **[Developer Guide](/docs/guides/developer-guide)** - Extend the platform

## Troubleshooting

### MongoDB Connection Failed

```bash
# Check if MongoDB is running
docker ps | grep mongo

# Restart MongoDB
docker restart mongodb
```

### Ollama Not Responding

```bash
# Check Ollama status
ollama list

# Restart Ollama service
systemctl restart ollama
```

### Port 3000 Already in Use

```bash
# Find process using port 3000
lsof -i :3000

# Or use a different port
npm run dev -- -p 3001
```

---

Need more help? Check the [Troubleshooting Guide](/docs/troubleshooting) or [open an issue](https://github.com/primus-solutions/primus-ai-platform/issues).
