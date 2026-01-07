---
id: troubleshooting
title: Troubleshooting
sidebar_label: ❓ Troubleshooting
---

# Troubleshooting Guide

## Common Issues

### MongoDB Connection Failed

**Error:** `MongoNetworkError: failed to connect to server`

**Solutions:**
```bash
# Check if MongoDB is running
docker ps | grep mongo

# Restart MongoDB
docker restart mongodb

# Check connection string
echo $MONGODB_URI
```

### Ollama Not Responding

**Error:** `ECONNREFUSED 127.0.0.1:11434`

**Solutions:**
```bash
# Check Ollama status
ollama list

# Restart Ollama
# macOS/Linux
systemctl restart ollama

# Windows
# Restart Ollama from system tray

# Verify endpoint
curl http://localhost:11434/api/tags
```

### Authentication Errors

**Error:** `NEXTAUTH_SECRET` missing

**Solution:**
```bash
# Generate secret
openssl rand -base64 32

# Add to .env.local
NEXTAUTH_SECRET=your-generated-secret
```

### Port Already in Use

**Error:** `EADDRINUSE: port 3000`

**Solutions:**
```bash
# Find process using port
# Windows
netstat -ano | findstr :3000

# macOS/Linux
lsof -i :3000

# Kill process or use different port
npm run dev -- -p 3001
```

### Build Failures

**Error:** TypeScript compilation errors

**Solutions:**
```bash
# Check types
npx tsc --noEmit

# Clear cache and rebuild
rm -rf .next
npm run build
```

### API Returns 401 Unauthorized

**Causes:**
1. Missing authentication token
2. Expired session
3. Invalid API key

**Solutions:**
```bash
# Check if logged in
# Clear cookies and re-login

# For API key auth, verify key is valid
curl -H "Authorization: Bearer YOUR_KEY" /api/auth/me
```

### AI Generation Fails

**Error:** `All AI providers unavailable`

**Solutions:**
1. Check if Ollama is running
2. Verify API keys are configured
3. Check provider status: `GET /api/models/status`

### Insufficient Credits

**Error:** `402 Payment Required`

**Solution:**
- Check credits balance
- Purchase more credits
- Or use demo account for testing

## Debug Mode

Enable verbose logging:

```env
DEBUG=true
LOG_LEVEL=debug
```

## Health Check

Verify system health:

```bash
curl http://localhost:3000/api/health

# Expected response
{
  "status": "healthy",
  "database": "connected",
  "providers": { "ollama": true, ... }
}
```

## Getting Help

1. Check this documentation
2. Search [GitHub Issues](https://github.com/primus-solutions/primus-ai-platform/issues)
3. Ask on [Discord](https://discord.gg/primus)
4. Email support@primussolutions.ai

## Reporting Bugs

When reporting issues, include:
- Error message
- Steps to reproduce
- Environment (OS, Node version)
- Relevant logs
