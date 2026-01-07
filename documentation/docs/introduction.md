---
id: introduction
title: Introduction to Primus AI Platform
sidebar_label: 📖 Introduction
slug: /
---

# Primus AI Platform

**Primus AI Platform** is a comprehensive, enterprise-grade AI SaaS platform that provides a unified interface for text generation, image creation, voice synthesis, video production, code assistance, and 20+ AI-powered tools.

## What is Primus AI Platform?

Primus AI Platform is a full-stack application built with modern technologies that enables:

- **Developers** to integrate AI capabilities into their applications via REST APIs
- **Businesses** to leverage AI tools for content creation, automation, and productivity
- **End Users** to access powerful AI tools through an intuitive web interface

## Key Features

### 🤖 Multi-Provider AI Router
Connect to multiple AI providers with automatic fallback:
- **Ollama** (Local) - Run AI models locally for privacy and cost savings
- **OpenAI** - GPT-4, DALL-E, Whisper integration
- **Anthropic** - Claude models support
- **Google AI** - Gemini models
- **HuggingFace** - Open-source models

### 🛠️ 20+ AI Tools

| Category | Tools |
|----------|-------|
| **Text** | Text Generator, Code Assistant, Document Editor |
| **Image** | Image Generator, Avatar Creator, Photo Restoration |
| **Video** | Video Generator, Video Summarizer |
| **Audio** | Voice Generator, Podcast Generator, Music Production |
| **Productivity** | Presentation Maker, Resume Builder, PDF Toolbox |
| **Development** | Website Builder, APK Builder, iOS Builder, MCP Builder |

### 🔐 Enterprise Features
- User authentication (Credentials + OAuth)
- Credit-based usage system
- Admin dashboard
- API key management
- Multi-tenant support

### 🎨 Modern UI/UX
- Responsive design
- Dark mode support
- Real-time streaming
- Framer Motion animations

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    Primus AI Platform                        │
├─────────────────────────────────────────────────────────────┤
│  Frontend (Next.js 16 + React 19 + TypeScript)              │
│  ├── Landing Page                                            │
│  ├── Dashboard (Admin, Profile, Settings)                    │
│  └── AI Tools (20+ tools)                                    │
├─────────────────────────────────────────────────────────────┤
│  Backend (Next.js API Routes)                                │
│  ├── Authentication (NextAuth)                               │
│  ├── AI Provider Router                                      │
│  └── 40+ REST API Endpoints                                  │
├─────────────────────────────────────────────────────────────┤
│  AI Providers                                                │
│  ├── Ollama (Local)    ├── OpenAI                           │
│  ├── Anthropic         ├── Google AI                        │
│  └── HuggingFace       └── Mock Provider                    │
├─────────────────────────────────────────────────────────────┤
│  Database (MongoDB)                                          │
│  ├── Users         ├── Conversations                        │
│  ├── Messages      ├── API Keys                             │
│  └── Audit Logs    └── Teams                                │
└─────────────────────────────────────────────────────────────┘
```

## Quick Links

- [🚀 Getting Started](/docs/getting-started) - Set up the platform in minutes
- [🏗️ Architecture](/docs/architecture/overview) - Understand the system design
- [🛠️ AI Tools](/docs/tools/overview) - Explore available AI tools
- [🔌 API Reference](/docs/api/overview) - Integrate with your applications
- [🚀 Deployment](/docs/deployment/overview) - Deploy to production

## Who Should Use This Documentation?

| Audience | Recommended Sections |
|----------|---------------------|
| **New Users** | Introduction → Getting Started → User Guide |
| **Developers** | Architecture → API Reference → Developer Guide |
| **DevOps** | Deployment → Configuration → Troubleshooting |
| **Contributors** | All sections + Contributing Guide |
