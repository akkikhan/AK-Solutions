// AI Provider Abstraction Layer
// Provides a unified interface for multiple AI providers with fallback support

import { 
  checkOllamaAvailable, 
  generateWithOllama, 
  chatWithOllama, 
  listOllamaModels,
  getDefaultModel,
  OllamaMessage 
} from './ollama';

// Provider Types
export type ProviderName = 'ollama' | 'openai' | 'anthropic' | 'google' | 'huggingface' | 'stability' | 'elevenlabs' | 'mock';

export interface TextGenerationOptions {
  temperature?: number;
  maxTokens?: number;
  topP?: number;
  topK?: number;
  systemPrompt?: string;
}

export interface ImageGenerationOptions {
  width?: number;
  height?: number;
  style?: string;
  quality?: 'standard' | 'hd';
  n?: number;
}

export interface VoiceGenerationOptions {
  voice?: string;
  speed?: number;
  format?: 'mp3' | 'wav' | 'ogg';
}

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface ProviderStatus {
  name: ProviderName;
  available: boolean;
  models: string[];
  defaultModel: string | null;
  capabilities: ('text' | 'image' | 'voice' | 'video' | 'embedding')[];
  lastChecked: Date;
  error?: string;
  isConfigured: boolean;
}

export interface GenerationResult {
  success: boolean;
  content: string;
  provider: ProviderName;
  model: string;
  tokens?: {
    prompt: number;
    completion: number;
    total: number;
  };
  latency: number;
  error?: string;
  isMock?: boolean;
}

export interface ImageGenerationResult {
  success: boolean;
  images: { url: string; base64?: string }[];
  provider: ProviderName;
  model: string;
  latency: number;
  error?: string;
  isMock?: boolean;
}

export interface VoiceGenerationResult {
  success: boolean;
  audioUrl: string;
  audioBase64?: string;
  provider: ProviderName;
  duration?: number;
  latency: number;
  error?: string;
  isMock?: boolean;
}

// Provider Interface
interface AIProvider {
  name: ProviderName;
  capabilities: ('text' | 'image' | 'voice' | 'video' | 'embedding')[];
  isConfigured(): boolean;
  isAvailable(): Promise<boolean>;
  getModels(): Promise<string[]>;
  getDefaultModel(): Promise<string>;
  generateText(prompt: string, model?: string, options?: TextGenerationOptions): Promise<string>;
  chat(messages: ChatMessage[], model?: string, options?: TextGenerationOptions): Promise<string>;
  generateImage?(prompt: string, options?: ImageGenerationOptions): Promise<{ url: string; base64?: string }[]>;
  generateVoice?(text: string, options?: VoiceGenerationOptions): Promise<{ url: string; base64?: string }>;
}

// Ollama Provider Implementation
class OllamaProvider implements AIProvider {
  name: ProviderName = 'ollama';
  capabilities: ('text' | 'image' | 'voice' | 'video' | 'embedding')[] = ['text', 'embedding'];
  
  isConfigured(): boolean {
    return true; // Always available locally
  }
  
  async isAvailable(): Promise<boolean> {
    return await checkOllamaAvailable();
  }
  
  async getModels(): Promise<string[]> {
    return await listOllamaModels();
  }
  
  async getDefaultModel(): Promise<string> {
    return await getDefaultModel();
  }
  
  async generateText(prompt: string, model?: string, options?: TextGenerationOptions): Promise<string> {
    const modelToUse = model || await this.getDefaultModel();
    return await generateWithOllama(modelToUse, prompt, {
      temperature: options?.temperature,
      top_p: options?.topP,
      top_k: options?.topK,
      num_predict: options?.maxTokens,
    });
  }
  
  async chat(messages: ChatMessage[], model?: string, options?: TextGenerationOptions): Promise<string> {
    const modelToUse = model || await this.getDefaultModel();
    const ollamaMessages: OllamaMessage[] = messages.map(m => ({
      role: m.role,
      content: m.content,
    }));
    return await chatWithOllama(modelToUse, ollamaMessages, {
      temperature: options?.temperature,
      top_p: options?.topP,
      top_k: options?.topK,
      num_predict: options?.maxTokens,
    });
  }
}

// OpenAI Provider (Mock - enable with OPENAI_API_KEY)
class OpenAIProvider implements AIProvider {
  name: ProviderName = 'openai';
  capabilities: ('text' | 'image' | 'voice' | 'video' | 'embedding')[] = ['text', 'image', 'voice', 'embedding'];
  private apiKey: string | undefined;
  
  constructor() {
    this.apiKey = process.env.OPENAI_API_KEY;
  }
  
  isConfigured(): boolean {
    return !!this.apiKey;
  }
  
  async isAvailable(): Promise<boolean> {
    if (!this.apiKey) return false;
    // In production, would check API status
    return true;
  }
  
  async getModels(): Promise<string[]> {
    return ['gpt-4-turbo', 'gpt-4', 'gpt-3.5-turbo', 'dall-e-3', 'tts-1', 'whisper-1'];
  }
  
  async getDefaultModel(): Promise<string> {
    return 'gpt-4-turbo';
  }
  
  async generateText(prompt: string, model?: string, options?: TextGenerationOptions): Promise<string> {
    if (!this.apiKey) {
      throw new Error('OpenAI API key not configured');
    }
    
    // Real implementation would call OpenAI API
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: model || 'gpt-4-turbo',
        messages: [{ role: 'user', content: prompt }],
        temperature: options?.temperature || 0.7,
        max_tokens: options?.maxTokens || 2048,
      }),
    });
    
    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.status}`);
    }
    
    const data = await response.json();
    return data.choices[0].message.content;
  }
  
  async chat(messages: ChatMessage[], model?: string, options?: TextGenerationOptions): Promise<string> {
    if (!this.apiKey) {
      throw new Error('OpenAI API key not configured');
    }
    
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: model || 'gpt-4-turbo',
        messages,
        temperature: options?.temperature || 0.7,
        max_tokens: options?.maxTokens || 2048,
      }),
    });
    
    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.status}`);
    }
    
    const data = await response.json();
    return data.choices[0].message.content;
  }
  
  async generateImage(prompt: string, options?: ImageGenerationOptions): Promise<{ url: string; base64?: string }[]> {
    if (!this.apiKey) {
      throw new Error('OpenAI API key not configured');
    }
    
    const response = await fetch('https://api.openai.com/v1/images/generations', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'dall-e-3',
        prompt,
        n: options?.n || 1,
        size: `${options?.width || 1024}x${options?.height || 1024}`,
        quality: options?.quality || 'standard',
      }),
    });
    
    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.status}`);
    }
    
    const data = await response.json();
    return data.data.map((img: any) => ({ url: img.url }));
  }
}

// Anthropic Provider (Mock - enable with ANTHROPIC_API_KEY)
class AnthropicProvider implements AIProvider {
  name: ProviderName = 'anthropic';
  capabilities: ('text' | 'image' | 'voice' | 'video' | 'embedding')[] = ['text'];
  private apiKey: string | undefined;
  
  constructor() {
    this.apiKey = process.env.ANTHROPIC_API_KEY;
  }
  
  isConfigured(): boolean {
    return !!this.apiKey;
  }
  
  async isAvailable(): Promise<boolean> {
    if (!this.apiKey) return false;
    return true;
  }
  
  async getModels(): Promise<string[]> {
    return ['claude-3-opus', 'claude-3-sonnet', 'claude-3-haiku'];
  }
  
  async getDefaultModel(): Promise<string> {
    return 'claude-3-sonnet';
  }
  
  async generateText(prompt: string, model?: string, options?: TextGenerationOptions): Promise<string> {
    if (!this.apiKey) {
      throw new Error('Anthropic API key not configured');
    }
    
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': this.apiKey,
        'anthropic-version': '2023-06-01',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: model || 'claude-3-sonnet-20240229',
        max_tokens: options?.maxTokens || 2048,
        messages: [{ role: 'user', content: prompt }],
      }),
    });
    
    if (!response.ok) {
      throw new Error(`Anthropic API error: ${response.status}`);
    }
    
    const data = await response.json();
    return data.content[0].text;
  }
  
  async chat(messages: ChatMessage[], model?: string, options?: TextGenerationOptions): Promise<string> {
    if (!this.apiKey) {
      throw new Error('Anthropic API key not configured');
    }
    
    // Filter out system messages for Anthropic format
    const systemPrompt = messages.find(m => m.role === 'system')?.content;
    const chatMessages = messages.filter(m => m.role !== 'system');
    
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': this.apiKey,
        'anthropic-version': '2023-06-01',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: model || 'claude-3-sonnet-20240229',
        max_tokens: options?.maxTokens || 2048,
        system: systemPrompt || options?.systemPrompt,
        messages: chatMessages,
      }),
    });
    
    if (!response.ok) {
      throw new Error(`Anthropic API error: ${response.status}`);
    }
    
    const data = await response.json();
    return data.content[0].text;
  }
}

// Google AI Provider (Mock - enable with GOOGLE_AI_API_KEY)
class GoogleAIProvider implements AIProvider {
  name: ProviderName = 'google';
  capabilities: ('text' | 'image' | 'voice' | 'video' | 'embedding')[] = ['text', 'image', 'embedding'];
  private apiKey: string | undefined;
  
  constructor() {
    this.apiKey = process.env.GOOGLE_AI_API_KEY;
  }
  
  isConfigured(): boolean {
    return !!this.apiKey;
  }
  
  async isAvailable(): Promise<boolean> {
    if (!this.apiKey) return false;
    return true;
  }
  
  async getModels(): Promise<string[]> {
    return ['gemini-1.5-pro', 'gemini-1.5-flash', 'gemini-pro-vision'];
  }
  
  async getDefaultModel(): Promise<string> {
    return 'gemini-1.5-pro';
  }
  
  async generateText(prompt: string, model?: string, options?: TextGenerationOptions): Promise<string> {
    if (!this.apiKey) {
      throw new Error('Google AI API key not configured');
    }
    
    const modelId = model || 'gemini-1.5-pro';
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1/models/${modelId}:generateContent?key=${this.apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: options?.temperature || 0.7,
            maxOutputTokens: options?.maxTokens || 2048,
          },
        }),
      }
    );
    
    if (!response.ok) {
      throw new Error(`Google AI API error: ${response.status}`);
    }
    
    const data = await response.json();
    return data.candidates[0].content.parts[0].text;
  }
  
  async chat(messages: ChatMessage[], model?: string, options?: TextGenerationOptions): Promise<string> {
    // Convert to Gemini format
    const contents = messages.map(m => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }));
    
    return this.generateText(contents.map(c => c.parts[0].text).join('\n'), model, options);
  }
}

// Mock Provider (always available for testing)
class MockProvider implements AIProvider {
  name: ProviderName = 'mock';
  capabilities: ('text' | 'image' | 'voice' | 'video' | 'embedding')[] = ['text', 'image', 'voice', 'video', 'embedding'];
  
  isConfigured(): boolean {
    return true;
  }
  
  async isAvailable(): Promise<boolean> {
    return true;
  }
  
  async getModels(): Promise<string[]> {
    return ['mock-gpt-4', 'mock-claude', 'mock-gemini', 'mock-dall-e', 'mock-tts'];
  }
  
  async getDefaultModel(): Promise<string> {
    return 'mock-gpt-4';
  }
  
  async generateText(prompt: string, model?: string, options?: TextGenerationOptions): Promise<string> {
    await new Promise(resolve => setTimeout(resolve, 300 + Math.random() * 500));
    
    const responses = [
      `This is a mock AI response for your prompt. In production, this would be generated by ${model || 'a real AI model'}.`,
      `Here's a simulated response to: "${prompt.substring(0, 50)}...". Configure API keys to enable real AI providers.`,
      `Mock response generated. The actual AI would provide a thoughtful answer based on the context provided.`,
    ];
    
    return responses[Math.floor(Math.random() * responses.length)] + 
           `\n\n[Mock Mode - Add API keys to enable real providers]`;
  }
  
  async chat(messages: ChatMessage[], model?: string, options?: TextGenerationOptions): Promise<string> {
    await new Promise(resolve => setTimeout(resolve, 200 + Math.random() * 300));
    
    const lastMessage = messages[messages.length - 1];
    return `[Mock Chat Response]\n\nResponding to: "${lastMessage.content.substring(0, 50)}..."\n\n` +
           `This conversation has ${messages.length} messages. ` +
           `In production, this would be handled by ${model || 'a configured AI provider'}.`;
  }
  
  async generateImage(prompt: string, options?: ImageGenerationOptions): Promise<{ url: string; base64?: string }[]> {
    await new Promise(resolve => setTimeout(resolve, 500 + Math.random() * 1000));
    
    const width = options?.width || 1024;
    const height = options?.height || 1024;
    const n = options?.n || 1;
    
    // Return placeholder images
    const images = [];
    for (let i = 0; i < n; i++) {
      images.push({
        url: `https://placehold.co/${width}x${height}/1a1a2e/eee?text=${encodeURIComponent(prompt.substring(0, 30))}`,
      });
    }
    return images;
  }
  
  async generateVoice(text: string, options?: VoiceGenerationOptions): Promise<{ url: string; base64?: string }> {
    await new Promise(resolve => setTimeout(resolve, 300 + Math.random() * 500));
    
    // Return a placeholder audio URL
    return {
      url: '/audio/mock-speech.mp3', // Would be a real audio file in production
    };
  }
}

// Provider Router - manages multiple providers with fallback
export class AIProviderRouter {
  private providers: AIProvider[] = [];
  private statusCache: Map<ProviderName, ProviderStatus> = new Map();
  private statusCacheTTL = 60000; // 1 minute cache
  
  constructor() {
    // Initialize providers in order of preference
    this.providers = [
      new OllamaProvider(),     // Local first
      new OpenAIProvider(),     // Then OpenAI
      new AnthropicProvider(),  // Then Anthropic
      new GoogleAIProvider(),   // Then Google
      new MockProvider(),       // Fallback mock
    ];
  }
  
  // Get status of all providers
  async getProviderStatuses(): Promise<ProviderStatus[]> {
    const statuses: ProviderStatus[] = [];
    
    for (const provider of this.providers) {
      const cached = this.statusCache.get(provider.name);
      if (cached && (Date.now() - cached.lastChecked.getTime()) < this.statusCacheTTL) {
        statuses.push(cached);
        continue;
      }
      
      try {
        const isConfigured = provider.isConfigured();
        const available = isConfigured ? await provider.isAvailable() : false;
        const models = available ? await provider.getModels() : [];
        const defaultModel = available ? await provider.getDefaultModel() : null;
        
        const status: ProviderStatus = {
          name: provider.name,
          available,
          models,
          defaultModel,
          capabilities: provider.capabilities,
          lastChecked: new Date(),
          isConfigured,
        };
        
        this.statusCache.set(provider.name, status);
        statuses.push(status);
      } catch (error) {
        const status: ProviderStatus = {
          name: provider.name,
          available: false,
          models: [],
          defaultModel: null,
          capabilities: provider.capabilities,
          lastChecked: new Date(),
          error: error instanceof Error ? error.message : 'Unknown error',
          isConfigured: provider.isConfigured(),
        };
        
        this.statusCache.set(provider.name, status);
        statuses.push(status);
      }
    }
    
    return statuses;
  }
  
  // Get first available provider
  async getAvailableProvider(capability?: 'text' | 'image' | 'voice'): Promise<AIProvider | null> {
    for (const provider of this.providers) {
      if (capability && !provider.capabilities.includes(capability)) continue;
      if (await provider.isAvailable()) {
        return provider;
      }
    }
    return null;
  }
  
  // Generate text with automatic fallback
  async generateText(
    prompt: string, 
    options?: TextGenerationOptions & { preferredProvider?: ProviderName }
  ): Promise<GenerationResult> {
    const startTime = Date.now();
    
    // If preferred provider specified, try it first
    if (options?.preferredProvider) {
      const preferred = this.providers.find(p => p.name === options.preferredProvider);
      if (preferred && preferred.isConfigured() && await preferred.isAvailable()) {
        try {
          const model = await preferred.getDefaultModel();
          const content = await preferred.generateText(prompt, model, options);
          return {
            success: true,
            content,
            provider: preferred.name,
            model,
            latency: Date.now() - startTime,
            isMock: preferred.name === 'mock',
          };
        } catch (error) {
          console.warn(`Preferred provider ${options.preferredProvider} failed:`, error);
        }
      }
    }
    
    // Try each provider in order
    for (const provider of this.providers) {
      if (!provider.capabilities.includes('text')) continue;
      if (!provider.isConfigured()) continue;
      
      if (await provider.isAvailable()) {
        try {
          const model = await provider.getDefaultModel();
          const content = await provider.generateText(prompt, model, options);
          return {
            success: true,
            content,
            provider: provider.name,
            model,
            latency: Date.now() - startTime,
            isMock: provider.name === 'mock',
          };
        } catch (error) {
          console.warn(`Provider ${provider.name} failed:`, error);
          continue;
        }
      }
    }
    
    return {
      success: false,
      content: '',
      provider: 'mock',
      model: 'none',
      latency: Date.now() - startTime,
      error: 'All AI providers unavailable',
    };
  }
  
  // Chat with automatic fallback
  async chat(
    messages: ChatMessage[],
    options?: TextGenerationOptions & { preferredProvider?: ProviderName }
  ): Promise<GenerationResult> {
    const startTime = Date.now();
    
    for (const provider of this.providers) {
      if (!provider.capabilities.includes('text')) continue;
      if (!provider.isConfigured()) continue;
      
      if (await provider.isAvailable()) {
        try {
          const model = await provider.getDefaultModel();
          const content = await provider.chat(messages, model, options);
          return {
            success: true,
            content,
            provider: provider.name,
            model,
            latency: Date.now() - startTime,
            isMock: provider.name === 'mock',
          };
        } catch (error) {
          console.warn(`Provider ${provider.name} chat failed:`, error);
          continue;
        }
      }
    }
    
    return {
      success: false,
      content: '',
      provider: 'mock',
      model: 'none',
      latency: Date.now() - startTime,
      error: 'All AI providers unavailable for chat',
    };
  }
  
  // Generate image with automatic fallback
  async generateImage(
    prompt: string,
    options?: ImageGenerationOptions & { preferredProvider?: ProviderName }
  ): Promise<ImageGenerationResult> {
    const startTime = Date.now();
    
    for (const provider of this.providers) {
      if (!provider.capabilities.includes('image')) continue;
      if (!provider.generateImage) continue;
      if (!provider.isConfigured()) continue;
      
      if (await provider.isAvailable()) {
        try {
          const model = await provider.getDefaultModel();
          const images = await provider.generateImage(prompt, options);
          return {
            success: true,
            images,
            provider: provider.name,
            model,
            latency: Date.now() - startTime,
            isMock: provider.name === 'mock',
          };
        } catch (error) {
          console.warn(`Provider ${provider.name} image generation failed:`, error);
          continue;
        }
      }
    }
    
    // Fallback to mock
    const mockProvider = this.providers.find(p => p.name === 'mock') as MockProvider;
    const images = await mockProvider.generateImage!(prompt, options);
    return {
      success: true,
      images,
      provider: 'mock',
      model: 'mock-dall-e',
      latency: Date.now() - startTime,
      isMock: true,
    };
  }
}

// Singleton instance
export const aiRouter = new AIProviderRouter();

// Convenience functions
export async function generateText(prompt: string, options?: TextGenerationOptions): Promise<GenerationResult> {
  return aiRouter.generateText(prompt, options);
}

export async function chat(messages: ChatMessage[], options?: TextGenerationOptions): Promise<GenerationResult> {
  return aiRouter.chat(messages, options);
}

export async function generateImage(prompt: string, options?: ImageGenerationOptions): Promise<ImageGenerationResult> {
  return aiRouter.generateImage(prompt, options);
}

export async function getProviderStatuses(): Promise<ProviderStatus[]> {
  return aiRouter.getProviderStatuses();
}
