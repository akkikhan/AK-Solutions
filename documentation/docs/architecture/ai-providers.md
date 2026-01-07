---
id: ai-providers
title: AI Providers
sidebar_label: AI Providers
---

# AI Providers Architecture

The Primus AI Platform supports multiple AI providers with a unified interface and automatic fallback capabilities.

## Provider Router

The `AIProviderRouter` is the central component that manages all AI providers:

```typescript
// lib/services/ai-provider.ts
export class AIProviderRouter {
  private providers: AIProvider[] = [];
  
  constructor() {
    // Providers in priority order
    this.providers = [
      new OllamaProvider(),     // Local first (free, private)
      new OpenAIProvider(),     // Then cloud providers
      new AnthropicProvider(),
      new GoogleAIProvider(),
      new MockProvider(),       // Fallback
    ];
  }
}
```

## Supported Providers

### 1. Ollama (Local)

**Best for:** Privacy-conscious users, offline development, cost savings

```typescript
// Configuration
OLLAMA_BASE_URL=http://localhost:11434

// Capabilities
✅ Text Generation
✅ Embeddings
❌ Image Generation
❌ Voice Synthesis
```

**Setup:**
```bash
# Install Ollama
curl -fsSL https://ollama.ai/install.sh | sh

# Pull models
ollama pull llama2
ollama pull mistral
ollama pull codellama
```

**Available Models:**
| Model | Size | Best For |
|-------|------|----------|
| llama2 | 7B | General text |
| mistral | 7B | Fast responses |
| codellama | 7B | Code generation |
| llama2:13b | 13B | Better quality |

### 2. OpenAI

**Best for:** Production applications, image generation, voice synthesis

```typescript
// Configuration
OPENAI_API_KEY=sk-your-key-here

// Capabilities
✅ Text Generation (GPT-4, GPT-3.5)
✅ Image Generation (DALL-E 3)
✅ Voice Synthesis (TTS-1)
✅ Embeddings
✅ Transcription (Whisper)
```

**Models:**
| Model | Use Case | Pricing |
|-------|----------|---------|
| gpt-4-turbo | Best quality | $0.01/1K tokens |
| gpt-4 | High quality | $0.03/1K tokens |
| gpt-3.5-turbo | Fast, cheap | $0.0005/1K tokens |
| dall-e-3 | Image gen | $0.04/image |
| tts-1 | Voice | $0.015/1K chars |

### 3. Anthropic (Claude)

**Best for:** Long-form content, nuanced reasoning, safety-focused applications

```typescript
// Configuration
ANTHROPIC_API_KEY=your-key-here

// Capabilities
✅ Text Generation
❌ Image Generation
❌ Voice Synthesis
```

**Models:**
| Model | Context | Best For |
|-------|---------|----------|
| claude-3-opus | 200K | Complex reasoning |
| claude-3-sonnet | 200K | Balanced |
| claude-3-haiku | 200K | Fast, efficient |

### 4. Google AI (Gemini)

**Best for:** Multimodal tasks, Google ecosystem integration

```typescript
// Configuration
GOOGLE_AI_API_KEY=your-key-here

// Capabilities
✅ Text Generation
✅ Image Understanding
✅ Embeddings
```

**Models:**
| Model | Features |
|-------|----------|
| gemini-1.5-pro | 1M context, multimodal |
| gemini-1.5-flash | Fast, efficient |
| gemini-pro-vision | Image understanding |

### 5. Mock Provider

**Best for:** Testing, development without API keys

```typescript
// Always available, no configuration needed
// Returns simulated responses for all capabilities

// Capabilities
✅ Text Generation (simulated)
✅ Image Generation (placeholder images)
✅ Voice Synthesis (placeholder audio)
```

## Provider Interface

All providers implement the `AIProvider` interface:

```typescript
interface AIProvider {
  name: ProviderName;
  capabilities: ('text' | 'image' | 'voice' | 'video' | 'embedding')[];
  
  // Configuration
  isConfigured(): boolean;
  isAvailable(): Promise<boolean>;
  
  // Models
  getModels(): Promise<string[]>;
  getDefaultModel(): Promise<string>;
  
  // Generation
  generateText(prompt: string, model?: string, options?: TextGenerationOptions): Promise<string>;
  chat(messages: ChatMessage[], model?: string, options?: TextGenerationOptions): Promise<string>;
  
  // Optional capabilities
  generateImage?(prompt: string, options?: ImageGenerationOptions): Promise<{ url: string }[]>;
  generateVoice?(text: string, options?: VoiceGenerationOptions): Promise<{ url: string }>;
}
```

## Automatic Fallback

The router automatically tries providers in order until one succeeds:

```typescript
async generateText(prompt: string, options?: TextGenerationOptions): Promise<GenerationResult> {
  for (const provider of this.providers) {
    // Skip if provider doesn't support text
    if (!provider.capabilities.includes('text')) continue;
    
    // Skip if not configured
    if (!provider.isConfigured()) continue;
    
    // Try this provider
    if (await provider.isAvailable()) {
      try {
        const content = await provider.generateText(prompt, undefined, options);
        return { success: true, content, provider: provider.name };
      } catch (error) {
        console.warn(`Provider ${provider.name} failed:`, error);
        continue; // Try next provider
      }
    }
  }
  
  return { success: false, error: 'All providers unavailable' };
}
```

## Provider Status API

Check which providers are available:

```bash
GET /api/models/status

# Response
{
  "providers": [
    {
      "name": "ollama",
      "available": true,
      "models": ["llama2", "mistral"],
      "defaultModel": "llama2",
      "capabilities": ["text", "embedding"]
    },
    {
      "name": "openai",
      "available": false,
      "isConfigured": false,
      "error": "API key not configured"
    }
  ]
}
```

## Usage Examples

### Generate Text

```typescript
import { generateText } from '@/lib/services/ai-provider';

const result = await generateText('Write a poem about coding');

console.log(result);
// {
//   success: true,
//   content: "In lines of code...",
//   provider: "ollama",
//   model: "llama2",
//   latency: 1234,
//   isMock: false
// }
```

### Chat Completion

```typescript
import { chat } from '@/lib/services/ai-provider';

const result = await chat([
  { role: 'system', content: 'You are a helpful assistant.' },
  { role: 'user', content: 'Hello!' }
]);
```

### Image Generation

```typescript
import { generateImage } from '@/lib/services/ai-provider';

const result = await generateImage('A sunset over mountains', {
  width: 1024,
  height: 1024,
  style: 'vivid'
});
```

## Adding a New Provider

1. Create provider class implementing `AIProvider`:

```typescript
// lib/services/providers/new-provider.ts
class NewProvider implements AIProvider {
  name: ProviderName = 'newprovider';
  capabilities = ['text'];
  
  isConfigured(): boolean {
    return !!process.env.NEW_PROVIDER_API_KEY;
  }
  
  // ... implement other methods
}
```

2. Add to router in `ai-provider.ts`:

```typescript
this.providers = [
  new OllamaProvider(),
  new OpenAIProvider(),
  new NewProvider(),  // Add here
  new MockProvider(),
];
```

3. Add type to `ProviderName`:

```typescript
type ProviderName = 'ollama' | 'openai' | 'newprovider' | 'mock';
```
