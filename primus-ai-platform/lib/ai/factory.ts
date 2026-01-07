import { AIProvider } from './types';
import { OllamaProvider } from './providers/ollama';

export class AIFactory {
    private static instance: AIFactory;
    private providers: Map<string, AIProvider> = new Map();

    private constructor() {
        this.initializeProviders();
    }

    public static getInstance(): AIFactory {
        if (!AIFactory.instance) {
            AIFactory.instance = new AIFactory();
        }
        return AIFactory.instance;
    }

    private initializeProviders() {
        // Initialize Ollama
        const ollamaUrl = process.env.OLLAMA_URL || 'http://localhost:11434';
        const ollama = new OllamaProvider(ollamaUrl);
        this.providers.set(ollama.id, ollama);

        // Future providers (OpenAI, Anthropic, etc.) can be initialized here
        // based on API keys in process.env
    }

    public getProvider(id: string): AIProvider | undefined {
        return this.providers.get(id);
    }

    public getAllProviders(): AIProvider[] {
        return Array.from(this.providers.values());
    }

    public async getHealthyProviders(): Promise<AIProvider[]> {
        const providers = this.getAllProviders();
        const healthChecks = await Promise.all(
            providers.map(async (p) => {
                const isHealthy = await p.checkHealth();
                return { provider: p, isHealthy };
            })
        );
        return healthChecks.filter(r => r.isHealthy).map(r => r.provider);
    }
}
