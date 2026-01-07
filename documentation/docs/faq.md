---
id: faq
title: Frequently Asked Questions
sidebar_label: ❓ FAQ
---

# Frequently Asked Questions

## General Questions

### What is Primus AI Platform?

Primus AI Platform is a comprehensive AI SaaS platform that provides text generation, image creation, voice synthesis, video production, and 20+ AI-powered tools through a unified interface and API.

### Who is Primus AI Platform for?

- **End Users**: Access AI tools through an intuitive web interface
- **Developers**: Integrate AI capabilities via REST APIs
- **Businesses**: Leverage AI for content creation and automation
- **Enterprises**: Self-host with full customization

### Is my data secure?

Yes. Data is encrypted in transit (TLS) and at rest. Conversations are private to your account. For enterprise deployments, you can self-host for complete data control.

### Which AI models are supported?

- **Ollama** (Local): Llama 2, Mistral, CodeLlama, and any Ollama-compatible model
- **OpenAI**: GPT-4, GPT-3.5, DALL-E 3, Whisper, TTS
- **Anthropic**: Claude 3 (Opus, Sonnet, Haiku)
- **Google AI**: Gemini Pro, Gemini Flash

---

## Account & Billing

### How do I create an account?

1. Go to the platform URL
2. Click "Sign Up"
3. Enter your details
4. Verify your email

### How does the credit system work?

- New accounts receive 100 free credits
- Each AI operation costs credits (1 for text, 5 for images, etc.)
- Credits never expire
- Purchase more credits anytime

### What payment methods are accepted?

We accept all major credit cards and PayPal through our secure payment processor.

### Can I get a refund?

Unused credits can be refunded within 30 days of purchase. Contact support@primussolutions.ai.

### Is there a free tier?

Yes! New accounts get 100 free credits. The mock provider is always available for testing without using credits.

---

## Technical Questions

### How do I get an API key?

1. Log in to your account
2. Go to Dashboard → API Keys
3. Click "Create New Key"
4. Copy and store securely

### What's the API rate limit?

| Plan | Requests/min | Requests/day |
|------|--------------|--------------|
| Free | 10 | 100 |
| Pro | 60 | 1,000 |
| Enterprise | 300 | 10,000 |

### Can I use my own AI provider keys?

Yes! Configure your own API keys in the `.env.local` file for OpenAI, Anthropic, or Google AI.

### How do I run AI locally?

1. Install Ollama: `curl -fsSL https://ollama.ai/install.sh | sh`
2. Pull a model: `ollama pull llama2`
3. Start the platform - it will auto-detect Ollama

### Why is my AI response slow?

Possible causes:
- Large response size (reduce `maxTokens`)
- Heavy model (try `mistral` instead of `llama2:13b`)
- Network latency (for cloud providers)
- Ollama not running (for local)

### How do I add streaming responses?

The API supports streaming. Use Server-Sent Events (SSE):

```javascript
const response = await fetch('/api/generate/text', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ prompt, stream: true }),
});

const reader = response.body.getReader();
while (true) {
  const { done, value } = await reader.read();
  if (done) break;
  console.log(new TextDecoder().decode(value));
}
```

---

## AI & Content

### How accurate are AI responses?

AI responses are generated based on training data and may contain inaccuracies. Always verify important information from authoritative sources.

### Can AI generate code?

Yes! The Code Assistant tool can:
- Generate code from descriptions
- Explain existing code
- Debug and fix issues
- Support multiple languages

### What image formats are supported?

Generated images are provided as:
- URLs (temporary, 24h expiry)
- Base64-encoded data (permanent)
- PNG format (default)

### Is generated content copyrighted?

Generally, you own the rights to AI-generated content you create. However, consult legal advice for commercial use cases.

### Can AI write in different languages?

Yes, most models support multiple languages. Specify the language in your prompt:

```
Write a poem in Spanish about the ocean.
```

---

## Deployment

### Can I self-host Primus AI Platform?

Yes! See our [Deployment Guide](/docs/deployment/overview) for:
- Docker deployment
- Vercel deployment
- AWS/GCP/Azure deployment

### What are the system requirements?

| Component | Minimum | Recommended |
|-----------|---------|-------------|
| Node.js | 18 | 20 LTS |
| RAM | 2GB | 8GB |
| Storage | 10GB | 50GB |
| MongoDB | 6.0 | 7.0 |

For Ollama (local AI):
- 8GB RAM minimum
- 16GB+ recommended for larger models

### How do I update to a new version?

```bash
git pull origin main
npm install
npm run build
npm start
```

---

## Troubleshooting

### "All AI providers unavailable"

1. Check if Ollama is running: `curl http://localhost:11434/api/tags`
2. Verify API keys are configured in `.env.local`
3. Check provider status: `GET /api/models/status`

### "Insufficient credits"

Purchase more credits at Dashboard → Credits, or use the mock provider for testing.

### "Authentication failed"

1. Clear browser cookies
2. Check if session expired
3. Verify API key is valid
4. Check NEXTAUTH_SECRET is set

### Images not generating?

Image generation requires OpenAI API key with DALL-E access. Local Ollama doesn't support image generation.

---

## Contact & Support

### How do I get help?

- **Documentation**: You're here!
- **Discord**: [Join our community](https://discord.gg/primus)
- **Email**: support@primussolutions.ai
- **GitHub Issues**: [Report bugs](https://github.com/primus-solutions/primus-ai-platform/issues)

### How do I report a bug?

1. Check existing [GitHub Issues](https://github.com/primus-solutions/primus-ai-platform/issues)
2. If new, create an issue with:
   - Description of the problem
   - Steps to reproduce
   - Expected vs actual behavior
   - Environment details

### How do I request a feature?

Open a [GitHub Discussion](https://github.com/primus-solutions/primus-ai-platform/discussions) with:
- Feature description
- Use case / why it's needed
- Suggested implementation (optional)
