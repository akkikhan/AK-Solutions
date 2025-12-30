
import { NextRequest, NextResponse } from 'next/server';
import { AppService } from '@/lib/services/app-service';

export async function GET(
  request: NextRequest,
  props: { params: Promise<{ slug: string }> }
) {
  try {
    const params = await props.params;
    const slug = params.slug;
    const app = await AppService.getAppBySlug(slug);

    if (!app) {
      return NextResponse.json(
        { success: false, error: 'App not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, app });
  } catch (error) {
    console.error('Error fetching app:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

