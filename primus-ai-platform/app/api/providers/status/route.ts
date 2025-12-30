import { NextRequest, NextResponse } from 'next/server';
import { getProviderStatuses, ProviderStatus } from '@/lib/services/ai-provider';

export interface ProvidersStatusResponse {
  providers: ProviderStatus[];
  primaryProvider: string | null;
  timestamp: string;
}

export async function GET(request: NextRequest) {
  try {
    const statuses = await getProviderStatuses();
    
    // Find first available provider
    const primaryProvider = statuses.find(p => p.available)?.name || null;
    
    const response: ProvidersStatusResponse = {
      providers: statuses,
      primaryProvider,
      timestamp: new Date().toISOString(),
    };
    
    return NextResponse.json(response);
  } catch (error) {
    console.error('Error getting provider statuses:', error);
    return NextResponse.json(
      { error: 'Failed to get provider statuses' },
      { status: 500 }
    );
  }
}

