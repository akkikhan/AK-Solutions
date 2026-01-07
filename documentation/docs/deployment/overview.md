---
id: overview
title: Deployment Overview
sidebar_label: Overview
---

# Deployment Guide

## Deployment Options

| Platform | Best For | Complexity |
|----------|----------|------------|
| Vercel | Fastest setup | Easy |
| Docker | Self-hosted | Medium |
| AWS/GCP/Azure | Enterprise | Advanced |

## Prerequisites

- Node.js 18+
- MongoDB database
- Environment variables configured
- (Optional) AI provider API keys

## Quick Start

### Option 1: Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Set environment variables in Vercel dashboard
```

### Option 2: Docker

```bash
# Build image
docker build -t primus-ai-platform .

# Run container
docker run -p 3000:3000 --env-file .env primus-ai-platform
```

### Option 3: Traditional Server

```bash
# Build
npm run build

# Start production server
npm start
```

## Environment Setup

Required variables:

```env
NEXTAUTH_URL=https://your-domain.com
NEXTAUTH_SECRET=your-secret-key
MONGODB_URI=mongodb://...
```

## Post-Deployment

1. Verify health endpoint: `/api/health`
2. Test authentication
3. Configure AI providers
4. Set up monitoring
5. Configure backups
