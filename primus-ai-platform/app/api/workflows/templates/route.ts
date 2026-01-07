import { NextRequest, NextResponse } from 'next/server';
import { workflowService } from '@/lib/services/workflow-service';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category') || undefined;

    const templates = await workflowService.listTemplates(category);
    const categories = workflowService.getTemplateCategories();

    return NextResponse.json({
      success: true,
      templates,
      categories,
      total: templates.length,
    });
  } catch (error: any) {
    console.error('Error listing workflow templates:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}










