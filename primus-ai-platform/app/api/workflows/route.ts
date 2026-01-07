import { NextRequest, NextResponse } from 'next/server';
import { workflowService } from '@/lib/services/workflow-service';
import { authService } from '@/lib/services/auth-service';

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('auth-token')?.value;
    const provider = request.cookies.get('auth-provider')?.value as any;

    if (!token) {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      );
    }

    const payload = await authService.validateToken(token, provider);
    if (!payload) {
      return NextResponse.json(
        { success: false, error: 'Invalid token' },
        { status: 401 }
      );
    }

    const workflows = await workflowService.listWorkflows(payload.sub);

    return NextResponse.json({
      success: true,
      workflows,
      total: workflows.length,
    });
  } catch (error: any) {
    console.error('Error listing workflows:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get('auth-token')?.value;
    const provider = request.cookies.get('auth-provider')?.value as any;

    if (!token) {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      );
    }

    const payload = await authService.validateToken(token, provider);
    if (!payload) {
      return NextResponse.json(
        { success: false, error: 'Invalid token' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { name, description, templateId, teamId } = body;

    if (!name) {
      return NextResponse.json(
        { success: false, error: 'Workflow name is required' },
        { status: 400 }
      );
    }

    const workflow = await workflowService.createWorkflow({
      name,
      description,
      userId: payload.sub,
      teamId,
      templateId,
    });

    return NextResponse.json({
      success: true,
      workflow,
    });
  } catch (error: any) {
    console.error('Error creating workflow:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}










