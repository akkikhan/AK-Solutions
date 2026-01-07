/**
 * Primus AI - Universal Model Hub
 * Unified interface for all local AI models (Ollama, Azure AI Foundry, HuggingFace)
 * 
 * Created: December 19, 2024
 */

// Model Provider Types
export type ModelProvider = 'ollama' | 'azure-foundry' | 'huggingface' | 'local-sd' | 'local-tts';

// Model Categories
export type ModelCategory = 
  | 'chat'           // General conversation
  | 'code'           // Code generation
  | 'vision'         // Image understanding
  | 'image-gen'      // Image generation
  | 'video-gen'      // Video generation
  | 'voice-tts'      // Text-to-speech
  | 'voice-stt'      // Speech-to-text
  | 'embedding'      // Text embeddings
  | 'reasoning'      // Math/logic reasoning
  | 'uncensored';    // Uncensored models

// Model Definition
export interface AIModel {
  id: string;
  name: string;
  displayName: string;
  provider: ModelProvider;
  category: ModelCategory[];
  size: string;
  description: string;
  isInstalled: boolean;
  isRunning?: boolean;
  endpoint?: string;
  parameters?: {
    contextLength?: number;
    maxTokens?: number;
    temperature?: number;
  };
  license?: string;
  benchmark?: {
    speed: number;      // tokens/sec
    quality: number;    // 1-10 rating
    memoryUsage: string;
  };
}

// Provider Endpoints
const ENDPOINTS = {
  ollama: process.env.NEXT_PUBLIC_OLLAMA_URL || 'http://localhost:11434',
  localSD: process.env.LOCAL_SD_URL || 'http://localhost:5051',
  localTTS: process.env.LOCAL_TTS_URL || 'http://localhost:5050',
  localVideo: process.env.LOCAL_VIDEO_URL || 'http://localhost:5052',
};

// ============================================================================
// MODEL REGISTRY - All Available Models
// ============================================================================

export const MODEL_REGISTRY: AIModel[] = [
  // ==================== OLLAMA MODELS ====================
  // Chat Models
  {
    id: 'llama3.2:latest',
    name: 'llama3.2:latest',
    displayName: 'Llama 3.2',
    provider: 'ollama',
    category: ['chat'],
    size: '2.0 GB',
    description: 'Fast, efficient chat model by Meta',
    isInstalled: true,
    license: 'Llama 3.2 Community License',
  },
  {
    id: 'llama3:latest',
    name: 'llama3:latest',
    displayName: 'Llama 3',
    provider: 'ollama',
    category: ['chat'],
    size: '4.7 GB',
    description: 'High-quality chat model by Meta',
    isInstalled: true,
    license: 'Llama 3 Community License',
  },
  {
    id: 'llama3.1:8b',
    name: 'llama3.1:8b',
    displayName: 'Llama 3.1 8B',
    provider: 'ollama',
    category: ['chat'],
    size: '4.7 GB',
    description: 'Latest Llama model with improved capabilities',
    isInstalled: false, // Will be installed
    license: 'Llama 3.1 Community License',
  },
  {
    id: 'qwen2.5:7b',
    name: 'qwen2.5:7b',
    displayName: 'Qwen 2.5 7B',
    provider: 'ollama',
    category: ['chat', 'reasoning'],
    size: '4.7 GB',
    description: 'Top-performing open model by Alibaba',
    isInstalled: false, // Will be installed
    license: 'Apache 2.0',
  },
  {
    id: 'mistral:latest',
    name: 'mistral:latest',
    displayName: 'Mistral 7B',
    provider: 'ollama',
    category: ['chat'],
    size: '4.4 GB',
    description: 'Efficient and powerful by Mistral AI',
    isInstalled: true,
    license: 'Apache 2.0',
  },
  {
    id: 'gemma3:1b',
    name: 'gemma3:1b',
    displayName: 'Gemma 3 1B',
    provider: 'ollama',
    category: ['chat'],
    size: '815 MB',
    description: 'Lightweight model by Google',
    isInstalled: true,
    license: 'Gemma License',
  },
  {
    id: 'phi3:mini',
    name: 'phi3:mini',
    displayName: 'Phi-3 Mini',
    provider: 'ollama',
    category: ['chat', 'reasoning'],
    size: '2.2 GB',
    description: 'Compact powerful model by Microsoft',
    isInstalled: false, // Will be installed
    license: 'MIT',
  },
  {
    id: 'hermes3:latest',
    name: 'hermes3:latest',
    displayName: 'Hermes 3',
    provider: 'ollama',
    category: ['chat'],
    size: '4.7 GB',
    description: 'Instruction-following specialist',
    isInstalled: true,
    license: 'Apache 2.0',
  },
  
  // Code Models
  {
    id: 'deepseek-coder:6.7b',
    name: 'deepseek-coder:6.7b',
    displayName: 'DeepSeek Coder 6.7B',
    provider: 'ollama',
    category: ['code'],
    size: '3.8 GB',
    description: 'Advanced code generation model',
    isInstalled: true,
    license: 'DeepSeek License',
  },
  {
    id: 'codellama:7b',
    name: 'codellama:7b',
    displayName: 'Code Llama 7B',
    provider: 'ollama',
    category: ['code'],
    size: '3.8 GB',
    description: 'Code-specialized Llama by Meta',
    isInstalled: true,
    license: 'Llama 2 Community License',
  },
  {
    id: 'qwen2.5-coder:1.5b',
    name: 'qwen2.5-coder:1.5b',
    displayName: 'Qwen 2.5 Coder 1.5B',
    provider: 'ollama',
    category: ['code'],
    size: '986 MB',
    description: 'Lightweight code model',
    isInstalled: true,
    license: 'Apache 2.0',
  },
  
  // Vision Models
  {
    id: 'llava:7b',
    name: 'llava:7b',
    displayName: 'LLaVA 7B',
    provider: 'ollama',
    category: ['vision', 'chat'],
    size: '4.7 GB',
    description: 'Vision-language model for image understanding',
    isInstalled: true,
    license: 'Apache 2.0',
  },
  
  // Uncensored Models
  {
    id: 'dolphin-llama3:latest',
    name: 'dolphin-llama3:latest',
    displayName: 'Dolphin Llama 3',
    provider: 'ollama',
    category: ['chat', 'uncensored'],
    size: '4.7 GB',
    description: 'Uncensored chat model',
    isInstalled: true,
    license: 'Apache 2.0',
  },
  {
    id: 'dolphin-mistral:7b',
    name: 'dolphin-mistral:7b',
    displayName: 'Dolphin Mistral 7B',
    provider: 'ollama',
    category: ['chat', 'uncensored'],
    size: '4.1 GB',
    description: 'Uncensored Mistral variant',
    isInstalled: true,
    license: 'Apache 2.0',
  },
  {
    id: 'dolphin-mixtral:8x7b',
    name: 'dolphin-mixtral:8x7b',
    displayName: 'Dolphin Mixtral 8x7B',
    provider: 'ollama',
    category: ['chat', 'uncensored'],
    size: '26 GB',
    description: 'Large uncensored MoE model',
    isInstalled: true,
    license: 'Apache 2.0',
  },
  {
    id: 'llama2-uncensored:7b',
    name: 'llama2-uncensored:7b',
    displayName: 'Llama 2 Uncensored 7B',
    provider: 'ollama',
    category: ['chat', 'uncensored'],
    size: '3.8 GB',
    description: 'Uncensored Llama 2',
    isInstalled: true,
    license: 'Llama 2 Community License',
  },
  {
    id: 'llama2-uncensored:70b',
    name: 'llama2-uncensored:70b',
    displayName: 'Llama 2 Uncensored 70B',
    provider: 'ollama',
    category: ['chat', 'uncensored'],
    size: '38 GB',
    description: 'Large uncensored Llama 2',
    isInstalled: true,
    license: 'Llama 2 Community License',
  },
  {
    id: 'wizard-vicuna-uncensored:latest',
    name: 'wizard-vicuna-uncensored:latest',
    displayName: 'Wizard Vicuna Uncensored',
    provider: 'ollama',
    category: ['chat', 'uncensored'],
    size: '3.8 GB',
    description: 'Wizard + Vicuna uncensored blend',
    isInstalled: true,
    license: 'Apache 2.0',
  },
  {
    id: 'wizardlm-uncensored:13b',
    name: 'wizardlm-uncensored:13b',
    displayName: 'WizardLM Uncensored 13B',
    provider: 'ollama',
    category: ['chat', 'uncensored'],
    size: '7.4 GB',
    description: 'Larger WizardLM uncensored',
    isInstalled: true,
    license: 'Apache 2.0',
  },
  
  // Large Models
  {
    id: 'gpt-oss:120b',
    name: 'gpt-oss:120b',
    displayName: 'GPT-OSS 120B',
    provider: 'ollama',
    category: ['chat'],
    size: '65 GB',
    description: 'Largest open-source GPT model',
    isInstalled: true,
    license: 'MIT',
  },
  
  // Embedding Models
  {
    id: 'nomic-embed-text',
    name: 'nomic-embed-text',
    displayName: 'Nomic Embed Text',
    provider: 'ollama',
    category: ['embedding'],
    size: '274 MB',
    description: 'Fast text embeddings',
    isInstalled: false, // Will be installed
    license: 'Apache 2.0',
  },
  
  // ==================== LOCAL SD MODELS ====================
  {
    id: 'sd-absolute-reality',
    name: 'AbsoluteReality_v1.8.1',
    displayName: 'Absolute Reality',
    provider: 'local-sd',
    category: ['image-gen'],
    size: '3.97 GB',
    description: 'Photorealistic image generation',
    isInstalled: true,
    endpoint: ENDPOINTS.localSD,
  },
  {
    id: 'sd-majicmix-realistic',
    name: 'majicMIX_realistic_v6',
    displayName: 'MajicMIX Realistic',
    provider: 'local-sd',
    category: ['image-gen'],
    size: '3.97 GB',
    description: 'Realistic portrait generation',
    isInstalled: true,
    endpoint: ENDPOINTS.localSD,
  },
  {
    id: 'sd-photon',
    name: 'Photon_v1',
    displayName: 'Photon',
    provider: 'local-sd',
    category: ['image-gen'],
    size: '3.97 GB',
    description: 'High-quality photorealistic',
    isInstalled: true,
    endpoint: ENDPOINTS.localSD,
  },
  {
    id: 'sd-openjourney',
    name: 'openjourney',
    displayName: 'OpenJourney',
    provider: 'local-sd',
    category: ['image-gen'],
    size: '4.43 GB',
    description: 'Midjourney-style art generation',
    isInstalled: true,
    endpoint: ENDPOINTS.localSD,
  },
  {
    id: 'sd-dreamlike',
    name: 'dreamlike-photoreal-2.0',
    displayName: 'Dreamlike Photoreal',
    provider: 'local-sd',
    category: ['image-gen'],
    size: '1.99 GB',
    description: 'Dreamy photorealistic style',
    isInstalled: true,
    endpoint: ENDPOINTS.localSD,
  },
  
  // ==================== AZURE AI FOUNDRY (ONNX) ====================
  {
    id: 'phi-4-mini-gpu',
    name: 'Phi-4-mini-instruct-generic-gpu',
    displayName: 'Phi-4 Mini (GPU)',
    provider: 'azure-foundry',
    category: ['chat', 'reasoning'],
    size: '3.8 GB',
    description: 'Microsoft Phi-4 for GPU inference',
    isInstalled: false,
    license: 'MIT',
  },
  {
    id: 'phi-3.5-mini-gpu',
    name: 'Phi-3.5-mini-instruct-generic-gpu',
    displayName: 'Phi-3.5 Mini (GPU)',
    provider: 'azure-foundry',
    category: ['chat'],
    size: '2.2 GB',
    description: 'Compact but capable',
    isInstalled: false,
    license: 'MIT',
  },
  {
    id: 'whisper-small',
    name: 'openai-whisper-small-generic-cpu',
    displayName: 'Whisper Small',
    provider: 'azure-foundry',
    category: ['voice-stt'],
    size: '1.1 GB',
    description: 'Speech-to-text transcription',
    isInstalled: false,
    license: 'Apache 2.0',
  },
  {
    id: 'whisper-base',
    name: 'openai-whisper-base-generic-cpu',
    displayName: 'Whisper Base',
    provider: 'azure-foundry',
    category: ['voice-stt'],
    size: '383 MB',
    description: 'Lightweight speech-to-text',
    isInstalled: false,
    license: 'Apache 2.0',
  },
  {
    id: 'deepseek-r1-7b',
    name: 'DeepSeek-R1-Distill-Qwen-7B-generic-gpu',
    displayName: 'DeepSeek R1 7B',
    provider: 'azure-foundry',
    category: ['reasoning', 'chat'],
    size: '5.7 GB',
    description: 'Advanced reasoning model',
    isInstalled: false,
    license: 'MIT',
  },
];

// ============================================================================
// MODEL HUB SERVICE
// ============================================================================

class ModelHubService {
  private installedModels: Set<string> = new Set();
  
  constructor() {
    this.refreshInstalledModels();
  }
  
  // Refresh the list of installed models from Ollama
  async refreshInstalledModels(): Promise<void> {
    try {
      const response = await fetch(`${ENDPOINTS.ollama}/api/tags`);
      if (response.ok) {
        const data = await response.json();
        this.installedModels = new Set(
          data.models?.map((m: any) => m.name) || []
        );
        
        // Update registry with installation status
        MODEL_REGISTRY.forEach(model => {
          if (model.provider === 'ollama') {
            model.isInstalled = this.installedModels.has(model.name);
          }
        });
      }
    } catch (error) {
      console.error('Failed to refresh installed models:', error);
    }
  }
  
  // Get all models
  getAllModels(): AIModel[] {
    return MODEL_REGISTRY;
  }
  
  // Get models by category
  getModelsByCategory(category: ModelCategory): AIModel[] {
    return MODEL_REGISTRY.filter(m => m.category.includes(category));
  }
  
  // Get models by provider
  getModelsByProvider(provider: ModelProvider): AIModel[] {
    return MODEL_REGISTRY.filter(m => m.provider === provider);
  }
  
  // Get installed models only
  getInstalledModels(): AIModel[] {
    return MODEL_REGISTRY.filter(m => m.isInstalled);
  }
  
  // Get chat models (for text generation)
  getChatModels(): AIModel[] {
    return this.getModelsByCategory('chat').filter(m => m.isInstalled);
  }
  
  // Get code models
  getCodeModels(): AIModel[] {
    return this.getModelsByCategory('code').filter(m => m.isInstalled);
  }
  
  // Get image generation models
  getImageModels(): AIModel[] {
    return this.getModelsByCategory('image-gen').filter(m => m.isInstalled);
  }
  
  // Get vision models
  getVisionModels(): AIModel[] {
    return this.getModelsByCategory('vision').filter(m => m.isInstalled);
  }
  
  // Get a specific model by ID
  getModel(id: string): AIModel | undefined {
    return MODEL_REGISTRY.find(m => m.id === id || m.name === id);
  }
  
  // Check if a provider is available
  async checkProviderHealth(provider: ModelProvider): Promise<boolean> {
    try {
      let url = '';
      switch (provider) {
        case 'ollama':
          url = `${ENDPOINTS.ollama}/api/tags`;
          break;
        case 'local-sd':
          url = `${ENDPOINTS.localSD}/health`;
          break;
        case 'local-tts':
          url = `${ENDPOINTS.localTTS}/health`;
          break;
        default:
          return false;
      }
      
      const response = await fetch(url, { method: 'GET' });
      return response.ok;
    } catch {
      return false;
    }
  }
  
  // Get provider status for all providers
  async getAllProviderStatus(): Promise<Record<ModelProvider, boolean>> {
    const [ollama, localSD, localTTS] = await Promise.all([
      this.checkProviderHealth('ollama'),
      this.checkProviderHealth('local-sd'),
      this.checkProviderHealth('local-tts'),
    ]);
    
    return {
      'ollama': ollama,
      'local-sd': localSD,
      'local-tts': localTTS,
      'azure-foundry': false, // Will implement later
      'huggingface': true, // Always available (API)
    };
  }
  
  // Get recommended model for a task
  getRecommendedModel(category: ModelCategory): AIModel | undefined {
    const models = this.getModelsByCategory(category).filter(m => m.isInstalled);
    
    // Priority order based on category
    const priorities: Record<ModelCategory, string[]> = {
      'chat': ['qwen2.5:7b', 'llama3.1:8b', 'llama3.2:latest', 'mistral:latest'],
      'code': ['deepseek-coder:6.7b', 'codellama:7b', 'qwen2.5-coder:1.5b'],
      'vision': ['llava:7b'],
      'image-gen': ['sd-absolute-reality', 'sd-photon'],
      'video-gen': [],
      'voice-tts': [],
      'voice-stt': ['whisper-small', 'whisper-base'],
      'embedding': ['nomic-embed-text'],
      'reasoning': ['phi3:mini', 'qwen2.5:7b'],
      'uncensored': ['dolphin-llama3:latest', 'dolphin-mixtral:8x7b'],
    };
    
    const priority = priorities[category] || [];
    for (const modelId of priority) {
      const model = models.find(m => m.id === modelId || m.name === modelId);
      if (model) return model;
    }
    
    return models[0];
  }
  
  // Generate with any model (unified interface)
  async generate(
    modelId: string,
    prompt: string,
    options?: {
      systemPrompt?: string;
      temperature?: number;
      maxTokens?: number;
      stream?: boolean;
    }
  ): Promise<string> {
    const model = this.getModel(modelId);
    if (!model) {
      throw new Error(`Model not found: ${modelId}`);
    }
    
    if (!model.isInstalled) {
      throw new Error(`Model not installed: ${modelId}`);
    }
    
    switch (model.provider) {
      case 'ollama':
        return this.generateWithOllama(model.name, prompt, options);
      case 'azure-foundry':
        return this.generateWithONNX(model.name, prompt, options);
      default:
        throw new Error(`Unsupported provider: ${model.provider}`);
    }
  }
  
  // Generate with Ollama
  private async generateWithOllama(
    modelName: string,
    prompt: string,
    options?: {
      systemPrompt?: string;
      temperature?: number;
      maxTokens?: number;
    }
  ): Promise<string> {
    const messages = [];
    
    if (options?.systemPrompt) {
      messages.push({ role: 'system', content: options.systemPrompt });
    }
    messages.push({ role: 'user', content: prompt });
    
    const response = await fetch(`${ENDPOINTS.ollama}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: modelName,
        messages,
        stream: false,
        options: {
          temperature: options?.temperature ?? 0.7,
          num_predict: options?.maxTokens ?? 2048,
        },
      }),
    });
    
    if (!response.ok) {
      throw new Error(`Ollama error: ${response.status}`);
    }
    
    const data = await response.json();
    return data.message?.content || '';
  }
  
  // Generate with ONNX Runtime (placeholder)
  private async generateWithONNX(
    modelName: string,
    prompt: string,
    options?: any
  ): Promise<string> {
    // TODO: Implement ONNX runtime inference
    throw new Error('ONNX inference not yet implemented');
  }
}

// Export singleton instance
export const modelHub = new ModelHubService();

// Export utility functions
export function getModelIcon(category: ModelCategory): string {
  const icons: Record<ModelCategory, string> = {
    'chat': 'MessageSquare',
    'code': 'Code',
    'vision': 'Eye',
    'image-gen': 'Image',
    'video-gen': 'Video',
    'voice-tts': 'Volume2',
    'voice-stt': 'Mic',
    'embedding': 'Database',
    'reasoning': 'Brain',
    'uncensored': 'Shield',
  };
  return icons[category] || 'Bot';
}

export function getProviderColor(provider: ModelProvider): string {
  const colors: Record<ModelProvider, string> = {
    'ollama': '#00D4FF',
    'azure-foundry': '#0078D4',
    'huggingface': '#FFD21E',
    'local-sd': '#A855F7',
    'local-tts': '#10B981',
  };
  return colors[provider] || '#6B7280';
}












