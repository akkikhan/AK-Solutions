import { NextRequest, NextResponse } from 'next/server';
import { generateWithOllama } from '@/lib/services/ollama';
import connectToDatabase from '@/lib/db';
import User from '@/lib/models/User';
import App from '@/lib/models/App';

export const maxDuration = 600; // Allow up to 10 minutes for AI generation

interface AgentConfig {
  name: string;
  description: string;
  systemPrompt: string;
  model: string;
  tools: string[];
  temperature: number;
  maxTokens: number;
}

interface AgentExecution {
  prompt: string;
  config: AgentConfig;
  appSlug?: string;
}

// GET - List saved agents
export async function GET() {
  try {
    // For now, return sample agents - in production, load from database
    const agents = [
      {
        id: 'research-agent',
        name: 'Research Agent',
        description: 'Searches web, analyzes documents, and synthesizes information',
        model: 'llama3.2:latest',
        tools: ['web_search', 'document_reader', 'summarizer'],
        createdAt: new Date().toISOString(),
      },
      {
        id: 'code-agent',
        name: 'Code Agent',
        description: 'Writes, reviews, and debugs code across multiple languages',
        model: 'deepseek-coder:6.7b',
        tools: ['code_generator', 'code_reviewer', 'terminal'],
        createdAt: new Date().toISOString(),
      },
    ];

    return NextResponse.json({ success: true, agents });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to list agents';
    console.error('Error listing agents:', errorMessage);
    return NextResponse.json({ success: false, error: errorMessage }, { status: 500 });
  }
}

// POST - Execute an agent
export async function POST(request: NextRequest) {
  try {
    const body: AgentExecution = await request.json();
    const { prompt, config, appSlug } = body;

    if (!prompt || !config) {
      return NextResponse.json(
        { success: false, error: 'Prompt and agent config are required' },
        { status: 400 }
      );
    }

    // Connect to database to handle credits and usage
    try {
      await connectToDatabase();
      
      // Mock Auth: Get demo user (in real auth this would be from session)
      const user = await User.findOne({ email: 'demo@primussolutions.ai' });
      
      if (appSlug && user) {
        const app = await App.findOne({ slug: appSlug });
        if (app) {
          // Check credits
          if (user.credits < app.creditCost) {
            return NextResponse.json(
              { success: false, error: `Insufficient credits. Required: ${app.creditCost}, Available: ${user.credits}` },
              { status: 402 }
            );
          }
          
          // Deduct credits
          user.credits -= app.creditCost;
          await user.save();
          
          // Update usage
          app.usage += 1;
          await app.save();
          
          console.log(`[DB] Deducted ${app.creditCost} credits from ${user.email} for ${app.name}`);
        }
      }
    } catch (dbError) {
      console.error('Database operation failed, proceeding with generation only:', dbError);
      // Don't block generation on DB error for now (fail open for demo)
    }

    const steps = [];

    // Step 1: Think/Plan
    steps.push({
      type: 'think',
      content: 'Analyzing the request and planning approach...',
      status: 'complete',
    });

    // Step 2: Tool usage (if applicable)
    if (config.tools && config.tools.length > 0) {
      const primaryTool = config.tools[0];
      steps.push({
        type: 'tool',
        content: `Using ${primaryTool}...`,
        status: 'complete',
        result: `Tool ${primaryTool} executed successfully`,
      });
    }

    // Step 3: Generate response using the model via Ollama
    const fullPrompt = `${config.systemPrompt || 'You are a helpful AI assistant.'}\n\nUser: ${prompt}\n\nAssistant:`;
    
    const modelName = config.model || 'llama3.2:latest';
    const response = await generateWithOllama(modelName, fullPrompt, {
      temperature: config.temperature || 0.7,
      num_predict: config.maxTokens || 1024,
    });

    steps.push({
      type: 'respond',
      content: 'Generating response...',
      status: 'complete',
      result: response,
    });

    return NextResponse.json({
      success: true,
      steps,
      response: response,
    });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to execute agent';
    console.error('Error executing agent:', errorMessage);
    return NextResponse.json({ success: false, error: errorMessage }, { status: 500 });
  }
}
