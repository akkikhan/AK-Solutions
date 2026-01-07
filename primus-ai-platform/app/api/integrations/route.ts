import { NextRequest, NextResponse } from 'next/server';
import { pluginService } from '@/lib/services/plugin-service';
import { authService } from '@/lib/services/auth-service';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category') || undefined;

    const integrations = await pluginService.listIntegrations(category);
    const categories = pluginService.getIntegrationCategories();

    return NextResponse.json({
      success: true,
      integrations,
      categories,
      total: integrations.length,
    });
  } catch (error: any) {
    console.error('Error listing integrations:', error);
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
    const { integrationId, config } = body;

    if (!integrationId) {
      return NextResponse.json(
        { success: false, error: 'Integration ID is required' },
        { status: 400 }
      );
    }

    const result = await pluginService.connectIntegration({
      integrationId,
      userId: payload.sub,
      config: config || {},
    });

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Integration connected',
    });
  } catch (error: any) {
    console.error('Error connecting integration:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}










