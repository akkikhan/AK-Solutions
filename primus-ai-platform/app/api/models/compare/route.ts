import { NextRequest, NextResponse } from 'next/server';
import { modelHubService } from '@/lib/services/model-hub-service';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { modelIds } = body;

    if (!modelIds || !Array.isArray(modelIds) || modelIds.length < 2) {
      return NextResponse.json(
        { success: false, error: 'At least 2 model IDs required for comparison' },
        { status: 400 }
      );
    }

    const comparison = await modelHubService.compareModels(modelIds);

    return NextResponse.json({
      success: true,
      ...comparison,
    });
  } catch (error: any) {
    console.error('Error comparing models:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}










