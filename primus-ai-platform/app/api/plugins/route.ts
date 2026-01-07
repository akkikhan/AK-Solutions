import { NextRequest, NextResponse } from 'next/server';
import { pluginService } from '@/lib/services/plugin-service';
import { authService } from '@/lib/services/auth-service';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category') || undefined;
    const isOfficial = searchParams.get('official') === 'true' ? true : undefined;

    const plugins = await pluginService.listPlugins({ category, isOfficial });
    const categories = pluginService.getPluginCategories();

    return NextResponse.json({
      success: true,
      plugins,
      categories,
      total: plugins.length,
    });
  } catch (error: any) {
    console.error('Error listing plugins:', error);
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
    const { pluginId, config, teamId } = body;

    if (!pluginId) {
      return NextResponse.json(
        { success: false, error: 'Plugin ID is required' },
        { status: 400 }
      );
    }

    const installation = await pluginService.installPlugin({
      pluginId,
      userId: payload.sub,
      teamId,
      config,
    });

    return NextResponse.json({
      success: true,
      installation,
    });
  } catch (error: any) {
    console.error('Error installing plugin:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}










