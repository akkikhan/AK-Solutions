import { NextRequest, NextResponse } from 'next/server';
import { generateWithOllama } from '@/lib/services/ollama';

export const maxDuration = 300;

interface IdeaRequest {
  companyName: string;
  productService: string;
  timeline: string;
  sessionType: string;
  goals: string;
  industry: string;
  teamSize: string;
  budget: string;
}

interface GeneratedIdea {
  title: string;
  description: string;
  category: string;
  impact: 'high' | 'medium' | 'low';
  effort: 'high' | 'medium' | 'low';
  timeline: string;
  actionItems: string[];
  metrics: string[];
}

const sessionTypeLabels: Record<string, string> = {
  growth: 'Growth & Expansion',
  product: 'Product Innovation',
  marketing: 'Marketing & Branding',
  problem: 'Problem Solving',
  team: 'Team & Culture',
  customer: 'Customer Experience',
  efficiency: 'Cost Optimization',
  strategy: 'Strategic Planning',
};

export async function POST(request: NextRequest) {
  try {
    const body: IdeaRequest = await request.json();
    const { companyName, productService, timeline, sessionType, goals, industry, teamSize, budget } = body;

    if (!companyName || !goals) {
      return NextResponse.json(
        { success: false, error: 'Company name and goals are required' },
        { status: 400 }
      );
    }

    const sessionLabel = sessionTypeLabels[sessionType] || 'Growth & Expansion';

    const systemPrompt = `You are an expert business strategist and innovation consultant. Generate actionable, creative, and practical business ideas.

Your ideas should be:
- Specific and tailored to the company context
- Realistic and achievable
- Include clear action items
- Have measurable success metrics
- Consider the company's resources and constraints

Always respond with valid JSON only, no additional text.`;

    const userPrompt = `Generate 4 innovative and actionable business ideas for the following company:

Company: ${companyName}
Industry: ${industry}
Product/Service: ${productService || 'Not specified'}
Team Size: ${teamSize}
Budget: ${budget}
Timeline Context: ${timeline || 'Not specified'}
Session Focus: ${sessionLabel}
Goals & Objectives: ${goals}

For each idea, provide:
1. A compelling title (max 10 words)
2. A detailed description (2-3 sentences)
3. Impact level (high/medium/low)
4. Effort level (high/medium/low)
5. Implementation timeline (e.g., "2-4 months")
6. 4 specific action items
7. 3 measurable success metrics

Respond with this exact JSON structure:
{
  "ideas": [
    {
      "title": "Idea Title",
      "description": "Detailed description of the idea.",
      "category": "${sessionLabel}",
      "impact": "high",
      "effort": "medium",
      "timeline": "3-6 months",
      "actionItems": ["Action 1", "Action 2", "Action 3", "Action 4"],
      "metrics": ["Metric 1", "Metric 2", "Metric 3"]
    }
  ]
}`;

    const response = await generateWithOllama('llama3.2:latest', `${systemPrompt}\n\n${userPrompt}`, {
      temperature: 0.7,
      num_predict: 4096,
    });

    // Parse the JSON response
    let ideas: GeneratedIdea[] = [];
    
    try {
      // Try to extract JSON from the response
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        if (parsed.ideas && Array.isArray(parsed.ideas)) {
          ideas = parsed.ideas.map((idea: Partial<GeneratedIdea>) => ({
            title: idea.title || 'Untitled Idea',
            description: idea.description || '',
            category: idea.category || sessionLabel,
            impact: validateLevel(idea.impact) || 'medium',
            effort: validateLevel(idea.effort) || 'medium',
            timeline: idea.timeline || '3 months',
            actionItems: Array.isArray(idea.actionItems) ? idea.actionItems.slice(0, 5) : [],
            metrics: Array.isArray(idea.metrics) ? idea.metrics.slice(0, 4) : [],
          }));
        }
      }
    } catch (parseError) {
      console.error('Failed to parse AI response:', parseError);
    }

    if (ideas.length === 0) {
      return NextResponse.json({
        success: false,
        error: 'Failed to generate ideas. Please try again.',
      });
    }

    return NextResponse.json({
      success: true,
      ideas,
      company: companyName,
      sessionType: sessionLabel,
    });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to generate ideas';
    console.error('Error generating ideas:', errorMessage);
    return NextResponse.json({ success: false, error: errorMessage }, { status: 500 });
  }
}

function validateLevel(level: string | undefined): 'high' | 'medium' | 'low' | undefined {
  if (level === 'high' || level === 'medium' || level === 'low') {
    return level;
  }
  return undefined;
}






