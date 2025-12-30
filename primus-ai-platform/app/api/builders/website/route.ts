import { NextRequest, NextResponse } from 'next/server';
import { generateWithOllama } from '@/lib/services/ollama';

export const maxDuration = 300;

interface WebsiteRequest {
  name: string;
  framework: string;
  styling: string;
  pages: any[];
  theme: any;
  prompt: string;
}

export async function POST(request: NextRequest) {
  try {
    const body: WebsiteRequest = await request.json();
    const { name, framework, styling, pages, theme, prompt } = body;

    if (!name || !framework) {
      return NextResponse.json(
        { success: false, error: 'Website name and framework are required' },
        { status: 400 }
      );
    }

    const systemPrompt = `You are an expert ${framework} developer. Generate production-ready, SEO-optimized, accessible website code.
- Use modern ${framework} best practices
- Ensure responsive design (mobile-first)
- Include SEO meta tags
- Add proper accessibility (ARIA, semantic HTML)
- Optimize for performance
- Use ${styling} for styling
- Follow ${framework} conventions`;

    const fullPrompt = `Generate ${framework} website code for: ${name}
Framework: ${framework}
Styling: ${styling}
Pages: ${pages.map(p => `${p.name} (${p.path})`).join(', ')}
Theme: Primary ${theme.primaryColor}, Font ${theme.fontFamily}
Additional: ${prompt}

Provide:
1. Main page component
2. Reusable section components
3. ${styling} styling code
4. Configuration files (next.config.js, tailwind.config.js, etc.)
5. SEO optimization`;

    const model = framework === 'nextjs' || framework === 'react' 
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
      config: generateConfig(framework, styling, theme),
    });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to generate website code';
    console.error('Error generating website:', errorMessage);
    return NextResponse.json({ success: false, error: errorMessage }, { status: 500 });
  }
}

function generateConfig(framework: string, styling: string, theme: any): string {
  if (framework === 'nextjs' && styling === 'tailwind') {
    return `module.exports = {
  theme: {
    extend: {
      colors: {
        primary: '${theme.primaryColor}',
        secondary: '${theme.secondaryColor}',
      },
    },
  },
}`;
  }
  return '// Configuration';
}

