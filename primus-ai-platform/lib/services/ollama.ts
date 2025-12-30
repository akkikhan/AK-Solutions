// Ollama API Service
// Connects to local Ollama instance for real AI model interactions

const OLLAMA_BASE_URL = process.env.NEXT_PUBLIC_OLLAMA_URL || 'http://localhost:11434';

export interface OllamaMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface OllamaChatRequest {
  model: string;
  messages: OllamaMessage[];
  stream?: boolean;
  options?: {
    temperature?: number;
    top_p?: number;
    top_k?: number;
    num_predict?: number;
  };
}

export interface OllamaChatResponse {
  model: string;
  created_at: string;
  message: {
    role: string;
    content: string;
  };
  done: boolean;
}

export interface OllamaGenerateRequest {
  model: string;
  prompt: string;
  stream?: boolean;
  options?: {
    temperature?: number;
    top_p?: number;
    top_k?: number;
    num_predict?: number;
  };
}

export interface OllamaGenerateResponse {
  model: string;
  created_at: string;
  response: string;
  done: boolean;
}

// Check if Ollama is available
export async function checkOllamaAvailable(): Promise<boolean> {
  try {
    const response = await fetch(`${OLLAMA_BASE_URL}/api/tags`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    return response.ok;
  } catch (error) {
    console.error('Ollama not available:', error);
    return false;
  }
}

// List available models
export async function listOllamaModels(): Promise<string[]> {
  try {
    const response = await fetch(`${OLLAMA_BASE_URL}/api/tags`);
    if (!response.ok) {
      throw new Error('Failed to fetch models');
    }
    const data = await response.json();
    return data.models?.map((model: any) => model.name) || [];
  } catch (error) {
    console.error('Error listing Ollama models:', error);
    return [];
  }
}

// Chat completion using Ollama
export async function chatWithOllama(
  model: string,
  messages: OllamaMessage[],
  options?: {
    temperature?: number;
    top_p?: number;
    top_k?: number;
    num_predict?: number;
  }
): Promise<string> {
  try {
    const response = await fetch(`${OLLAMA_BASE_URL}/api/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        messages,
        stream: false,
        options: options || {},
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Ollama API error: ${response.status} - ${errorText}`);
    }

    const data: OllamaChatResponse = await response.json();
    return data.message?.content || '';
  } catch (error) {
    console.error('Error chatting with Ollama:', error);
    throw error;
  }
}

// Generate text using Ollama
export async function generateWithOllama(
  model: string,
  prompt: string,
  options?: {
    temperature?: number;
    top_p?: number;
    top_k?: number;
    num_predict?: number;
  }
): Promise<string> {
  try {
    // Use streaming to avoid headers timeout for long generations
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 600000); // 10 minutes max total time

    const response = await fetch(`${OLLAMA_BASE_URL}/api/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        prompt,
        stream: true, // Enable streaming
        options: options || {},
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Ollama API error: ${response.status} - ${errorText}`);
    }

    if (!response.body) {
      throw new Error('No response body');
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let fullResponse = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value, { stream: true });
      // Ollama sends multiple JSON objects in the stream
      const lines = chunk.split('\n');
      
      for (const line of lines) {
        if (!line.trim()) continue;
        try {
          const json = JSON.parse(line);
          if (json.response) {
            fullResponse += json.response;
          }
          if (json.done) {
            // Generation complete
          }
        } catch (e) {
          // Ignore parse errors for partial chunks
          console.warn('Error parsing JSON chunk', e);
        }
      }
    }

    return fullResponse;
  } catch (error) {
    console.error('Error generating with Ollama:', error);
    throw error;
  }
}

// Get default model (prefer llama3.2 or llama3, fallback to first available)
export async function getDefaultModel(): Promise<string> {
  try {
    const models = await listOllamaModels();
    if (models.length === 0) {
      return 'llama3.2';
    }
    
    // Prefer llama3.2 or llama3
    const preferred = models.find(m => m.includes('llama3.2') || m.includes('llama3'));
    if (preferred) {
      return preferred;
    }
    
    return models[0];
  } catch (error) {
    console.error('Error getting default model:', error);
    return 'llama3.2';
  }
}










