import { NextRequest, NextResponse } from 'next/server';
import { modelHubService } from '@/lib/services/model-hub-service';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type') || undefined;
    const provider = searchParams.get('provider') || undefined;
    const tags = searchParams.get('tags')?.split(',') || undefined;
    const status = searchParams.get('status') || undefined;

    const models = await modelHubService.listModels({
      type,
      provider,
      tags,
      status,
    });

    return NextResponse.json({
      success: true,
      models,
      total: models.length,
    });
  } catch (error: any) {
    console.error('Error listing models:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
