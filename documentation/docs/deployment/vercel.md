---
id: vercel
title: Vercel Deployment
sidebar_label: Vercel
---

# Vercel Deployment

## Prerequisites

- GitHub/GitLab/Bitbucket account
- Vercel account
- MongoDB Atlas database (or other cloud MongoDB)

## Steps

### 1. Push to Git

```bash
git add .
git commit -m "Ready for deployment"
git push origin main
```

### 2. Import to Vercel

1. Go to [vercel.com](https://vercel.com)
2. Click "Add New Project"
3. Import your repository
4. Select the `primus-ai-platform` directory

### 3. Configure Environment Variables

Add these in Vercel dashboard:

```
NEXTAUTH_URL=https://your-app.vercel.app
NEXTAUTH_SECRET=generate-a-secret
MONGODB_URI=mongodb+srv://...

# Optional AI providers
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=...
```

### 4. Deploy

Click "Deploy" and wait for build to complete.

## Custom Domain

1. Go to Project Settings → Domains
2. Add your domain
3. Update DNS records
4. Update `NEXTAUTH_URL`

## Environment Tips

- Use Vercel's environment variable UI
- Set different values for Preview vs Production
- Never commit secrets to git
