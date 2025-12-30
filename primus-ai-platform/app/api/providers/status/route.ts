import { NextResponse } from 'next/server';
import { getProviderStatuses } from '@/lib/services/ai-provider';

export async function GET() {
  try {
    const statuses = await getProviderStatuses();
    
    const summary = {
      total: statuses.length,
      available: statuses.filter(s => s.available).length,
      configured: statuses.filter(s => s.isConfigured).length,
      capabilities: {
        text: statuses.filter(s => s.available && s.capabilities.includes('text')).map(s => s.name),
        image: statuses.filter(s => s.available && s.capabilities.includes('image')).map(s => s.name),
        voice: statuses.filter(s => s.available && s.capabilities.includes('voice')).map(s => s.name),
        video: statuses.filter(s => s.available && s.capabilities.includes('video')).map(s => s.name),
      },
    };

    return NextResponse.json({
      success: true,
      providers: statuses,
      summary,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error fetching provider statuses:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error',
        providers: [],
      },
      { status: 500 }
    );
  }
}
