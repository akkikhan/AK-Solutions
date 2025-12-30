import { NextRequest, NextResponse } from 'next/server';
import { generateWithOllama } from '@/lib/services/ollama';

export const maxDuration = 300;

interface ComponentRequest {
  template: string;
  framework: string;
  variant: string;
  style: string;
  prompt: string;
}

export async function POST(request: NextRequest) {
  try {
    const body: ComponentRequest = await request.json();
    const { template, framework, variant, style, prompt } = body;

    if (!template || !framework) {
      return NextResponse.json(
        { success: false, error: 'Template and framework are required' },
        { status: 400 }
      );
    }

    const systemPrompt = `You are an expert ${framework} developer. Generate production-ready, accessible, and well-documented component code.
- Use modern best practices
- Include TypeScript types
- Add proper error handling
- Ensure accessibility (ARIA labels, keyboard navigation)
- Optimize for performance
- Use ${style} for styling
- Follow ${framework} conventions`;

    const fullPrompt = `Generate a ${framework} component for: ${template}
Variant: ${variant}
Styling: ${style}
Additional requirements: ${prompt}

Provide:
1. Complete component code
2. TypeScript interfaces/types
3. Styling code (${style})
4. Usage example`;

    const model = framework === 'react' || framework === 'vue' || framework === 'svelte' 
      ? 'deepseek-coder:6.7b' 
      : 'llama3.2:latest';

    const code = await generateWithOllama(model, `${systemPrompt}\n\n${fullPrompt}`, {
      temperature: 0.3,
      num_predict: 4096,
    });

    return NextResponse.json({
      success: true,
      code,
      framework,
      template,
    });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to generate component';
    console.error('Error generating component:', errorMessage);
    return NextResponse.json({ success: false, error: errorMessage }, { status: 500 });
  }
}

