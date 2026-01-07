import { AIProvider, ChatRequest, ChatResponse, Model } from '../types';

interface OllamaModel {
    name: string;
    details?: {
        parameter_size?: string;
    };
}

export class OllamaProvider implements AIProvider {
    id = 'ollama';
    name = 'Ollama (Local)';
    private baseUrl: string;

    constructor(baseUrl: string = 'http://localhost:11434') {
        this.baseUrl = baseUrl.replace(/\/$/, ''); // Remove trailing slash
    }

    async chat(request: ChatRequest): Promise<ChatResponse> {
        try {
            const response = await fetch(`${this.baseUrl}/api/chat`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    model: request.model,
                    messages: request.messages,
                    stream: false, // Force non-streaming for now as per interface
                    options: {
                        temperature: request.temperature,
                        num_ctx: request.maxTokens, // Map maxTokens to context window or specific option if needed
                    }
                }),
            });

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`Ollama API error: ${response.status} - ${errorText}`);
            }

            const data = await response.json();

            return {
                id: `ollama-${Date.now()}`, // Ollama doesn't return an ID, so we generate one
                content: data.message?.content || '',
                role: 'assistant',
                model: data.model,
                usage: {
                    promptTokens: data.prompt_eval_count || 0,
                    completionTokens: data.eval_count || 0,
                    totalTokens: (data.prompt_eval_count || 0) + (data.eval_count || 0),
                },
            };

        } catch (error: unknown) {
            console.error('Ollama Provider Error:', error);
            throw error;
        }
    }

    async getModels(): Promise<Model[]> {
        try {
            const response = await fetch(`${this.baseUrl}/api/tags`);
            if (!response.ok) {
                return [];
            }
            const data = await response.json();

            return (data.models || []).map((m: OllamaModel) => ({
                id: m.name,
                name: m.name,
                provider: 'ollama',
                description: `Ollama model: ${m.name} (${m.details?.parameter_size || 'Unknown size'})`,
            }));
        } catch (error) {
            console.error('Failed to fetch Ollama models:', error);
            return [];
        }
    }

    async checkHealth(): Promise<boolean> {
        try {
            const response = await fetch(`${this.baseUrl}/api/tags`); // Simple ping by fetching tags
            return response.ok;
        } catch {
            return false;
        }
    }
}
