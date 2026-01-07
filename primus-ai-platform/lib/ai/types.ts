export interface Message {
    role: 'system' | 'user' | 'assistant';
    content: string;
}

export interface ChatRequest {
    model: string;
    messages: Message[];
    temperature?: number;
    maxTokens?: number;
    stream?: boolean;
}

export interface ChatResponse {
    id: string;
    content: string;
    role: 'assistant';
    model: string;
    usage?: {
        promptTokens: number;
        completionTokens: number;
        totalTokens: number;
    };
}

export interface Model {
    id: string;
    name: string;
    provider: string;
    description?: string;
    contextWindow?: number;
}

export interface AIProvider {
    id: string;
    name: string;

    // Core capabilities
    chat(request: ChatRequest): Promise<ChatResponse>;
    // streamChat(request: ChatRequest): AsyncGenerator<string, void, unknown>; // For future implementation

    // Management
    getModels(): Promise<Model[]>;
    checkHealth(): Promise<boolean>;
}

export interface AIProviderConfig {
    provider: string; // 'ollama' | 'openai' | 'anthropic' etc.
    apiKey?: string;
    baseUrl?: string;
    organizationId?: string;
}
