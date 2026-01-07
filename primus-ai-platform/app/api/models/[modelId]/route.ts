import { NextRequest, NextResponse } from 'next/server';
import { modelHubService } from '@/lib/services/model-hub-service';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ modelId: string }> }
) {
  try {
    const { modelId } = await params;
    const model = await modelHubService.getModel(modelId);

    if (!model) {
      return NextResponse.json(
        { success: false, error: 'Model not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      model,
    });
  } catch (error: any) {
    console.error('Error fetching model:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}










